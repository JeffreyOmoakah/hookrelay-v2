package tunnel

import (
	"fmt"
	"sync"
	"testing"
)

func TestRegistryRegisterAndGet(t *testing.T) {
	r := NewRegistry()
	c := &Conn{Slug: "abc123"}

	r.Register("abc123", c)

	got, ok := r.Get("abc123")
	if !ok {
		t.Fatal("expected to find registered conn")
	}
	if got.Slug != "abc123" {
		t.Fatalf("expected slug %q, got %q", "abc123", got.Slug)
	}
}

func TestRegistryGetMissing(t *testing.T) {
	r := NewRegistry()

	_, ok := r.Get("nonexistent")
	if ok {
		t.Fatal("expected Get to return false for missing slug")
	}
}

func TestRegistryUnregister(t *testing.T) {
	r := NewRegistry()
	r.Register("abc123", &Conn{Slug: "abc123"})

	r.Unregister("abc123")

	_, ok := r.Get("abc123")
	if ok {
		t.Fatal("expected conn to be removed after Unregister")
	}
}

func TestRegistryUnregisterMissing(t *testing.T) {
	r := NewRegistry()
	r.Unregister("nonexistent")
}

func TestRegistryRegisterOverwrite(t *testing.T) {
	r := NewRegistry()
	c1 := &Conn{Slug: "abc123"}
	c2 := &Conn{Slug: "abc123"}

	r.Register("abc123", c1)
	r.Register("abc123", c2)

	got, ok := r.Get("abc123")
	if !ok {
		t.Fatal("expected to find registered conn")
	}
	if got != c2 {
		t.Fatal("expected second Register to overwrite the first")
	}
}

func TestRegistryConcurrentAccess(t *testing.T) {
	r := NewRegistry()
	const goroutines = 100
	const opsPerGoroutine = 100

	var wg sync.WaitGroup
	wg.Add(goroutines)

	for g := 0; g < goroutines; g++ {
		go func(id int) {
			defer wg.Done()
			slug := fmt.Sprintf("slug-%d", id)
			c := &Conn{Slug: slug}

			for i := 0; i < opsPerGoroutine; i++ {
				r.Register(slug, c)

				r.Get(slug)

				r.Get("nonexistent")

				if i%2 == 0 {
					r.Unregister(slug)
				}
			}
		}(g)
	}

	wg.Wait()
}

func TestRegistryConcurrentRegisterUnregister(t *testing.T) {
	r := NewRegistry()
	const goroutines = 50
	const slug = "shared-slug"

	var wg sync.WaitGroup
	wg.Add(goroutines * 2)

	for g := 0; g < goroutines; g++ {
		go func() {
			defer wg.Done()
			r.Register(slug, &Conn{Slug: slug})
		}()
		go func() {
			defer wg.Done()
			r.Unregister(slug)
		}()
	}

	wg.Wait()
}

func TestRegistryConcurrentFinalState(t *testing.T) {
	r := NewRegistry()
	const n = 200

	var wg sync.WaitGroup
	wg.Add(n)

	for i := 0; i < n; i++ {
		go func(id int) {
			defer wg.Done()
			slug := fmt.Sprintf("final-%d", id)
			r.Register(slug, &Conn{Slug: slug})
		}(i)
	}

	wg.Wait()

	for i := 0; i < n; i++ {
		slug := fmt.Sprintf("final-%d", i)
		_, ok := r.Get(slug)
		if !ok {
			t.Fatalf("expected slug %q to be present after concurrent registers", slug)
		}
	}

	r.mu.RLock()
	count := len(r.conns)
	r.mu.RUnlock()

	if count != n {
		t.Fatalf("expected %d conns in registry, got %d", n, count)
	}
}

func TestRegistryCountEmpty(t *testing.T) {
	r := NewRegistry()
	if got := r.Count(); got != 0 {
		t.Fatalf("expected count 0, got %d", got)
	}
}

func TestRegistryCountAfterRegister(t *testing.T) {
	r := NewRegistry()
	r.Register("a", &Conn{Slug: "a"})
	r.Register("b", &Conn{Slug: "b"})
	r.Register("c", &Conn{Slug: "c"})

	if got := r.Count(); got != 3 {
		t.Fatalf("expected count 3, got %d", got)
	}
}

func TestRegistryCountAfterUnregister(t *testing.T) {
	r := NewRegistry()
	r.Register("a", &Conn{Slug: "a"})
	r.Register("b", &Conn{Slug: "b"})

	r.Unregister("a")

	if got := r.Count(); got != 1 {
		t.Fatalf("expected count 1, got %d", got)
	}
}

func TestRegistryCountConcurrent(t *testing.T) {
	r := NewRegistry()
	const n = 100

	var wg sync.WaitGroup
	wg.Add(n)
	for i := 0; i < n; i++ {
		go func(id int) {
			defer wg.Done()
			slug := fmt.Sprintf("count-%d", id)
			r.Register(slug, &Conn{Slug: slug})
		}(i)
	}
	wg.Wait()

	counts := make([]int, 50)
	wg.Add(50)
	for i := 0; i < 50; i++ {
		go func(idx int) {
			defer wg.Done()
			counts[idx] = r.Count()
		}(i)
	}
	wg.Wait()

	for i, c := range counts {
		if c != n {
			t.Fatalf("counts[%d] = %d, want %d", i, c, n)
		}
	}
}
