package main

import (
	"bufio"
	"context"
	"encoding/json"
	"flag"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"strings"
	"syscall"

	"github.com/JeffreyOmoakah/hookrelay-v2.git/internal/tunnel"
	"github.com/coder/websocket"
)

const (
	defaultServerURL  = "wss://hookrelay-v2.onrender.com"
	defaultPublicHost = "hookrelay-v2.onrender.com"
)

func main() {
	if len(os.Args) < 2 {
		printUsage()
		os.Exit(1)
	}

	switch os.Args[1] {
	case "login":
		handleLogin()
	case "tunnel":
		handleTunnel(os.Args[2:])
	case "help", "--help", "-h":
		printUsage()
	default:
		fmt.Fprintf(os.Stderr, "Unknown command: %s\n\n", os.Args[1])
		printUsage()
		os.Exit(1)
	}
}

func printUsage() {
	fmt.Println("Usage:")
	fmt.Println("  hookrelay login                         Store API key and server config")
	fmt.Println("  hookrelay tunnel <port> [--slug name]   Start a tunnel to a local port")
	fmt.Println("  hookrelay help                          Show this help message")
}

func handleLogin() {
	reader := bufio.NewReader(os.Stdin)

	fmt.Print("API key: ")
	apiKey, _ := reader.ReadString('\n')
	apiKey = strings.TrimSpace(apiKey)
	if apiKey == "" {
		fmt.Fprintln(os.Stderr, "Error: API key is required")
		os.Exit(1)
	}

	fmt.Printf("Server URL [%s]: ", defaultServerURL)
	serverURL, _ := reader.ReadString('\n')
	serverURL = strings.TrimSpace(serverURL)
	if serverURL == "" {
		serverURL = defaultServerURL
	}

	fmt.Printf("Public host [%s]: ", defaultPublicHost)
	publicHost, _ := reader.ReadString('\n')
	publicHost = strings.TrimSpace(publicHost)
	if publicHost == "" {
		publicHost = defaultPublicHost
	}

	cfg := &Config{
		APIKey:     apiKey,
		ServerURL:  serverURL,
		PublicHost: publicHost,
	}

	if err := saveConfig(cfg); err != nil {
		fmt.Fprintf(os.Stderr, "Error: failed to save config: %v\n", err)
		os.Exit(1)
	}

	path, _ := configPath()
	fmt.Printf("Configuration saved to %s\n", path)
}

func handleTunnel(args []string) {
	if len(args) < 1 {
		fmt.Fprintln(os.Stderr, "Error: port is required")
		fmt.Fprintln(os.Stderr, "Usage: hookrelay tunnel <port> [--slug name]")
		os.Exit(1)
	}

	port, err := strconv.Atoi(args[0])
	if err != nil || port < 1 || port > 65535 {
		fmt.Fprintf(os.Stderr, "Error: invalid port: %s\n", args[0])
		os.Exit(1)
	}

	fs := flag.NewFlagSet("tunnel", flag.ExitOnError)
	_ = fs.String("slug", "", "Reserved custom slug (requires paid plan)")
	if err := fs.Parse(args[1:]); err != nil {
		fmt.Fprintf(os.Stderr, "Error: %v\n", err)
		os.Exit(1)
	}

	cfg, err := loadConfig()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error: failed to load config: %v\n", err)
		fmt.Fprintln(os.Stderr, "Run 'hookrelay login' first")
		os.Exit(1)
	}

	if cfg.APIKey == "" {
		fmt.Fprintln(os.Stderr, "Error: API key not configured")
		fmt.Fprintln(os.Stderr, "Run 'hookrelay login' first")
		os.Exit(1)
	}

	serverURL := cfg.ServerURL
	if serverURL == "" {
		serverURL = defaultServerURL
	}

	publicHost := cfg.PublicHost
	if publicHost == "" {
		publicHost = defaultPublicHost
	}

	connectURL := strings.TrimRight(serverURL, "/") + "/api/v1/tunnels/connect"

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	fmt.Println("Connecting to", serverURL+"...")

	ws, _, err := websocket.Dial(ctx, connectURL, &websocket.DialOptions{
		HTTPHeader: http.Header{
			"Authorization": []string{"Bearer " + cfg.APIKey},
		},
	})
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error: failed to connect: %v\n", err)
		os.Exit(1)
	}
	defer ws.Close(websocket.StatusNormalClosure, "")

	_, data, err := ws.Read(ctx)
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error: failed to read server response: %v\n", err)
		os.Exit(1)
	}

	var welcome struct {
		Slug string `json:"slug"`
	}
	if err := json.Unmarshal(data, &welcome); err != nil {
		fmt.Fprintf(os.Stderr, "Error: failed to parse server response: %v\n", err)
		os.Exit(1)
	}

	if welcome.Slug == "" {
		fmt.Fprintf(os.Stderr, "Error: server did not assign a slug\n")
		os.Exit(1)
	}

	scheme := "https"
	if strings.HasPrefix(serverURL, "ws://") {
		scheme = "http"
	}

	fmt.Println()
	fmt.Printf("Forwarding  %s://%s/t/%s -> localhost:%d\n", scheme, publicHost, welcome.Slug, port)
	fmt.Println()
	fmt.Println("Press Ctrl+C to stop")
	fmt.Println()

	proxy := NewProxy(port)

	for {
		_, frameData, err := ws.Read(ctx)
		if err != nil {
			if ctx.Err() != nil {
				fmt.Println("\nShutting down...")
				return
			}
			if websocket.CloseStatus(err) == websocket.StatusNormalClosure {
				return
			}
			fmt.Fprintf(os.Stderr, "Connection error: %v\n", err)
			return
		}

		req, err := tunnel.DecodeFrameRequest(frameData)
		if err != nil {
			fmt.Fprintf(os.Stderr, "Failed to decode request: %v\n", err)
			continue
		}

		resp := proxy.Forward(req)

		respData, err := tunnel.EncodeFrameResponse(resp)
		if err != nil {
			fmt.Fprintf(os.Stderr, "Failed to encode response: %v\n", err)
			continue
		}

		if err := ws.Write(ctx, websocket.MessageBinary, respData); err != nil {
			if ctx.Err() != nil {
				fmt.Println("\nShutting down...")
				return
			}
			fmt.Fprintf(os.Stderr, "Failed to send response: %v\n", err)
			return
		}
	}
}
