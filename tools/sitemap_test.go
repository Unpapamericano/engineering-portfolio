package main

import "testing"

func TestSitemap(t *testing.T) {
	pages := map[string]bool{"index.html": true}
	for _, tc := range []struct {
		name, locations string
		valid           bool
	}{
		{"root", base, true},
		{"case", base + "Index.html", false},
		{"foreign", "https://example.org/", false},
		{"duplicate", base + "</loc></url><url><loc>" + base + "index.html", false},
		{"missing", "", false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			data := "<urlset><url><loc>" + tc.locations + "</loc></url></urlset>"
			if tc.locations == "" {
				data = "<urlset/>"
			}
			err := validate([]byte(data), pages)
			if (err == nil) != tc.valid {
				t.Fatalf("unexpected validation result: %v", err)
			}
		})
	}
}
