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
			data := `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>` + tc.locations + "</loc></url></urlset>"
			if tc.locations == "" {
				data = `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>`
			}
			err := validate([]byte(data), pages)
			if (err == nil) != tc.valid {
				t.Fatalf("unexpected validation result: %v", err)
			}
		})
	}
}

func TestSitemapStructure(t *testing.T) {
	const opening = `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`
	const entry = "<url><loc>" + base + "</loc></url>"
	for name, data := range map[string]string{
		"absent namespace":   "<urlset>" + entry + "</urlset>",
		"foreign namespace":  `<urlset xmlns="urn:example">` + entry + "</urlset>",
		"foreign location":   opening + `<url><loc xmlns="urn:example">` + base + "</loc></url></urlset>",
		"missing location":   opening + entry + "<url/></urlset>",
		"multiple locations": opening + "<url><loc>" + base + "</loc><loc>" + base + "projects/</loc></url></urlset>",
	} {
		t.Run(name, func(t *testing.T) {
			pages := map[string]bool{"index.html": true}
			if name == "multiple locations" {
				pages["projects/index.html"] = true
			}
			if validate([]byte(data), pages) == nil {
				t.Fatal("accepted invalid sitemap structure")
			}
		})
	}
}
