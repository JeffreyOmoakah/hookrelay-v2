#!/bin/sh
set -e

REPO="JeffreyOmoakah/hookrelay-v2"
BINARY_NAME="hookrelay"

# Allow version override: curl ... | sh -s -- v1.2.3
if [ -n "$1" ]; then
  VERSION="$1"
else
  VERSION=$(curl -fsSL "https://api.github.com/repos/$REPO/releases/latest" | grep '"tag_name"' | sed -E 's/.*"([^"]+)".*/\1/')
fi

if [ -z "$VERSION" ]; then
  echo "Error: could not determine latest version. Try specifying a version:"
  echo "  curl -fsSL https://hookrelay-v2-blush.vercel.app/install.sh | sh -s -- v0.1.0"
  exit 1
fi

echo "Installing hookrelay $VERSION..."

# Detect OS
OS=$(uname -s | tr '[:upper:]' '[:lower:]')
case "$OS" in
  darwin) OS="darwin" ;;
  linux)  OS="linux" ;;
  mingw*|msys*|cygwin*) OS="windows" ;;
  *)
    echo "Error: unsupported OS: $OS"
    exit 1
    ;;
esac

# Detect architecture
ARCH=$(uname -m)
case "$ARCH" in
  x86_64|amd64)  ARCH="amd64" ;;
  arm64|aarch64) ARCH="arm64" ;;
  *)
    echo "Error: unsupported architecture: $ARCH"
    exit 1
    ;;
esac

# Build download URL
EXT=""
if [ "$OS" = "windows" ]; then
  EXT=".exe"
fi

DOWNLOAD_URL="https://hookrelay-v2-blush.vercel.app/api/download/$VERSION/${BINARY_NAME}-${OS}-${ARCH}${EXT}"
TEMP_DIR=$(mktemp -d)
TEMP_FILE="$TEMP_DIR/$BINARY_NAME"

echo "Downloading $DOWNLOAD_URL..."
if ! curl -fsSL -A "hookrelay-installer" -o "$TEMP_FILE" "$DOWNLOAD_URL"; then
  echo "Error: download failed. Does release $VERSION exist?"
  echo "Check: https://github.com/$REPO/releases"
  rm -rf "$TEMP_DIR"
  exit 1
fi

# Install location: try /usr/local/bin first, fall back to ~/.hookrelay/bin
INSTALL_DIR="/usr/local/bin"
INSTALL_PATH="$INSTALL_DIR/$BINARY_NAME"

if ! cp "$TEMP_FILE" "$INSTALL_PATH" 2>/dev/null; then
  INSTALL_DIR="$HOME/.hookrelay/bin"
  INSTALL_PATH="$INSTALL_DIR/$BINARY_NAME"
  mkdir -p "$INSTALL_DIR"
  cp "$TEMP_FILE" "$INSTALL_PATH"
fi

chmod +x "$INSTALL_PATH"
rm -rf "$TEMP_DIR"

echo "✓ hookrelay installed to $INSTALL_PATH"

# Check if install dir is in PATH
if ! echo "$PATH" | tr ':' '\n' | grep -q "^$INSTALL_DIR$"; then
  echo ""
  echo "Note: $INSTALL_DIR is not in your PATH. Add it with:"
  echo "  export PATH=\"$INSTALL_DIR:\$PATH\""
  echo ""
  echo "Add that line to your ~/.zshrc or ~/.bashrc to make it permanent."
fi

echo ""
echo "Next steps:"
echo "  1. hookrelay login"
echo "  2. hookrelay tunnel 3000"
echo ""
echo "Docs: https://github.com/$REPO"
