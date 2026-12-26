package main

import (
	"encoding/xml"
	"fmt"
	"log"
	"os"
	"strings"
)

const base = "https://unpapamericano.github.io/engineering-portfolio/"

func validate(data []byte, pages map[string]bool) error {
	var sitemap struct {
		XMLName xml.Name `xml:"http://www.sitemaps.org/schemas/sitemap/0.9 urlset"`
		URLs    []struct {
			Locations []string `xml:"http://www.sitemaps.org/schemas/sitemap/0.9 loc"`
		} `xml:"http://www.sitemaps.org/schemas/sitemap/0.9 url"`
	}
	if err := xml.Unmarshal(data, &sitemap); err != nil {
		return err
	}
	seen := make(map[string]bool)
	for i, entry := range sitemap.URLs {
		if len(entry.Locations) != 1 {
			return fmt.Errorf("sitemap entry %d must contain exactly one loc", i+1)
		}
		location := entry.Locations[0]
		path, ok := strings.CutPrefix(location, base)
		if !ok {
			return fmt.Errorf("unexpected origin or path: %q", location)
		}
		if strings.HasSuffix(path, "/") || path == "" {
			path += "index.html"
		}
		if !pages[path] {
			return fmt.Errorf("missing page or incorrect case: %q", path)
		}
		if seen[path] {
			return fmt.Errorf("duplicate page: %q", path)
		}
		seen[path] = true
	}
	for path := range pages {
		if !seen[path] {
			return fmt.Errorf("page missing from sitemap: %q", path)
		}
	}
	return nil
}

func main() {
	pages := make(map[string]bool)
	for _, dir := range []string{"", "projects/", "prompt-safety/", "retail/"} {
		entries, err := os.ReadDir("./" + dir)
		if err != nil {
			log.Fatal(err)
		}
		for _, entry := range entries {
			if entry.Type().IsRegular() && strings.HasSuffix(entry.Name(), ".html") {
				pages[dir+entry.Name()] = true
			}
		}
	}
	data, err := os.ReadFile("sitemap.xml")
	if err != nil {
		log.Fatal(err)
	}
	if err := validate(data, pages); err != nil {
		log.Fatal(err)
	}
	fmt.Printf("Verified %d portfolio pages against sitemap.xml\n", len(pages))
}
