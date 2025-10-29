# n8n-nodes-crawl4ai v2.0

Complete n8n node for **Crawl4AI v0.7.x** - Advanced web scraping, data extraction, and browser automation.

## Features

This comprehensive node provides 6 main resource categories with 24+ operations covering all Crawl4AI capabilities:

### 🕷️ Crawler
- **Simple Crawl** - Basic URL crawling with markdown output
- **Deep Crawl** - Multi-level link following with depth control
- **Adaptive Crawl** - Intelligent crawling using information foraging (auto-stops when sufficient data collected)
- **Multi-URL Crawl** - Parallel crawling of multiple URLs

### 📊 Extraction
- **CSS Extraction** - Extract data using CSS selectors
- **XPath Extraction** - Extract data using XPath expressions
- **LLM Extraction** - Use AI to extract structured data with natural language instructions
- **JSON Schema Extraction** - Extract data matching a specific schema
- **Clustering Extraction** - Cluster and extract similar content blocks
- **Cosine Strategy** - Semantic clustering using cosine similarity

### 🌐 Browser
- **Execute JavaScript** - Run custom JS code on pages
- **Page Interaction** - Click, scroll, type, hover actions
- **Screenshot** - Capture full page, viewport, or element screenshots
- **Generate PDF** - Export pages as PDF documents
- **Virtual Scroll** - Handle infinite scroll pages
- **Wait for Elements** - Wait for dynamic content to load

### 📝 Content
- **Generate Markdown** - Convert pages to clean markdown
- **Fit Markdown** - Token-optimized markdown for LLMs
- **Chunk Content** - Split content with semantic/fixed/sliding strategies
- **Extract Media** - Get all images, videos, audio
- **Extract Links** - Get internal/external links with filtering
- **Content Selection** - Advanced content filtering

### 🔐 Session
- **Create Session** - Start persistent browser sessions
- **Resume Session** - Continue existing sessions
- **Get Cookies** - Retrieve session cookies
- **Set Cookies** - Set custom cookies
- **Identity Crawl** - User-specific personalized crawling
- **Auth Hook** - Automated authentication workflows

### 📄 File
- **Parse PDF** - Extract text and structure from PDFs
- **Download File** - Download files from URLs
- **Process Local File** - Process local HTML/PDF files
- **Process Raw HTML** - Parse HTML strings directly

## Installation

### Prerequisites

1. Crawl4AI service running (Docker or standalone)
2. n8n instance (self-hosted or Docker)

### Install in n8n

1. Copy this package to your n8n custom nodes directory:
   ```bash
   cd /path/to/n8n/custom-nodes/
   cp -r n8n-nodes-crawl4ai ./
   ```

2. Build the node:
   ```bash
   cd n8n-nodes-crawl4ai
   npm install
   npm run build
   ```

3. Restart n8n containers:
   ```bash
   # If using docker-compose
   cd /path/to/n8n
   docker-compose restart
   ```

## Configuration

### 1. Set Up Credentials

In n8n, create new credentials:
- **Type**: Crawl4AI API
- **Crawl4AI Base URL**: `http://crawl4ai:11235` (Docker network) or `https://crawler.yourhost.com`

#### LLM Configuration (for AI-powered extraction)

**Option 1: naga.ac AI Aggregator (Recommended)**
- Provider Type: `naga.ac AI Aggregator`
- LLM Provider: `openai/deepseek-v3.2-exp:free` (or any supported model)
- API Token: Your naga.ac token (starts with `ng-`)
- LLM Base URL: `https://api.naga.ac/v1`

**Option 2: OpenAI Direct**
- Provider Type: `OpenAI Direct`
- LLM Provider: `openai/gpt-4o-mini`
- API Token: Your OpenAI API key (starts with `sk-`)

**Option 3: Anthropic Direct**
- Provider Type: `Anthropic Direct`
- LLM Provider: `anthropic/claude-3-5-sonnet`
- API Token: Your Anthropic API key

### 2. Environment Variables (Optional)

For better security, set environment variables in your n8n `.env` file:

```bash
# LLM API Keys
OPENAI_API_KEY=your-key-here
LLM_PROVIDER=openai/gpt-4o-mini
LLM_TEMPERATURE=0.7
OPENAI_BASE_URL=https://api.naga.ac/v1
```

Reference in workflows: `{{ $env.OPENAI_API_KEY }}`

## Usage Examples

### Example 1: Simple Web Scraping

```
Resource: Crawler
Operation: Simple Crawl
URL: https://example.com
```

Returns markdown content, links, media, and metadata.

### Example 2: LLM-Powered Data Extraction

```
Resource: Extraction
Operation: LLM Extraction
URL: https://shop.example.com/product
Instruction: Extract the product name, price, description, and customer rating as JSON
```

Returns structured JSON data extracted by AI.

### Example 3: Adaptive Research Crawling

```
Resource: Crawler
Operation: Adaptive Crawl
URL: https://docs.example.com
Search Query: What are the API rate limits and pricing tiers?
Max Crawl Depth: 3
Minimum Confidence: 0.7
```

Intelligently follows links until it finds sufficient information to answer your query.

### Example 4: Screenshot & PDF Generation

```
Resource: Browser
Operation: Screenshot
URL: https://example.com
Screenshot Type: Full Page
Image Quality: 90
```

Returns base64-encoded screenshot.

### Example 5: Multi-URL Batch Processing

```
Resource: Crawler
Operation: Multi-URL Crawl
URLs:
https://example.com/page1
https://example.com/page2
https://example.com/page3
```

Crawls all URLs in parallel, returns one item per URL.

### Example 6: Vector Database Preparation

```
Resource: Content
Operation: Chunk Content
URL: https://docs.example.com
Chunking Strategy: Semantic
```

Splits content into semantic chunks perfect for vector databases and RAG systems.

### Example 7: Session-Based Authenticated Crawling

```
Step 1:
Resource: Session
Operation: Auth Hook
URL: https://app.example.com/dashboard
Auth Workflow:
  - Login URL: https://app.example.com/login
  - Username Selector: #username
  - Password Selector: #password
  - Submit Selector: button[type="submit"]
  - Username: your-username
  - Password: your-password

Step 2:
Resource: Session
Operation: Resume Session
Session ID: {{ $json.session_id }}
URL: https://app.example.com/private-data
```

Authenticates and maintains session for subsequent crawls.

## Advanced Options

### Browser Configuration
- Browser type (Chromium, Firefox, WebKit)
- Headless mode
- Viewport size
- User agent
- Stealth mode (anti-detection)
- Extra browser arguments

### Cache Options
- Cache mode (enabled, disabled, bypass, read-only, write-only)
- Cache TTL
- Perfect for frequently updated content

### Performance Options
- Max concurrent requests
- Rate limiting
- Network capture (HAR export)
- Console log capture

### Content Filtering
- Exclude tags/selectors
- Include specific selectors
- Word count threshold
- Remove overlays
- Keep only main content

## API Reference

### Crawl Response Structure

```javascript
{
  url: "https://example.com",
  success: true,
  markdown: "# Page Title\n\nContent...",
  html: "<html>...</html>",
  cleaned_html: "<main>...</main>",
  metadata: {
    title: "Page Title",
    description: "Page description",
    language: "en",
    keywords: ["key", "words"]
  },
  links: [{
    url: "https://example.com/link",
    text: "Link Text",
    type: "internal"
  }],
  media: {
    images: [{url: "...", alt: "..."}],
    videos: [{url: "...", type: "..."}],
    audio: []
  },
  screenshot: "base64-encoded-image",
  extracted_content: {} // When using extraction operations
}
```

### Extraction Response Structure

```javascript
{
  url: "https://example.com",
  success: true,
  extracted_data: {
    // Your extracted data based on instruction/schema
    title: "Product Name",
    price: 99.99,
    description: "Product description..."
  },
  markdown: "# Product Name\n\n...",
  metadata: {...}
}
```

## Troubleshooting

### Node Not Showing in n8n

1. Check if package is built:
   ```bash
   ls n8n-nodes-crawl4ai/dist/
   ```

2. Restart n8n:
   ```bash
   docker-compose restart
   ```

3. Check n8n logs:
   ```bash
   docker logs n8n-main -f
   ```

### Connection Errors

**Internal Docker Network** (Recommended):
- Use: `http://crawl4ai:11235`
- Faster, more secure
- Works only within Docker network

**External Access**:
- Use: `https://crawler.yourhost.com`
- Works from anywhere
- Requires Nginx proxy

### LLM Extraction Errors

1. **"API key not found"**
   - Check credentials are set
   - Verify API key format (ng- for naga.ac, sk- for OpenAI)

2. **"Model not found"**
   - Verify model name format: `provider/model`
   - Check model availability on your provider

3. **"Rate limit exceeded"**
   - Use Performance Options → Rate Limiting
   - Reduce concurrent requests

### Adaptive Crawling Not Stopping

- Increase **Minimum Confidence** (0.8-0.9)
- Reduce **Max Crawl Depth** (2-3)
- Make **Search Query** more specific

## Best Practices

### 1. Use Caching for Repeated Crawls
Enable cache for frequently accessed pages to reduce load and improve speed.

### 2. Respect Rate Limits
Configure rate limiting to avoid being blocked by target websites.

### 3. Use Stealth Mode for Bot Detection
Enable stealth mode in Browser Configuration when dealing with anti-bot systems.

### 4. Chunk Content for LLMs
Use Content → Chunk Content before feeding to LLMs or vector databases.

### 5. Session Management for Auth
Create sessions for authenticated areas, then resume for subsequent requests.

### 6. Adaptive Crawling for Research
Use Adaptive Crawl when you need to answer specific questions from documentation sites.

## Support & Resources

- **Crawl4AI Docs**: https://docs.crawl4ai.com/
- **n8n Community**: https://community.n8n.io/
- **GitHub Issues**: [Your repo URL]

## License

MIT

## Changelog

### v2.0.0 (2025-01-24)
- Complete rewrite with 6 resource categories
- Added 24+ operations covering all Crawl4AI v0.7.x features
- Enhanced credentials with naga.ac AI aggregator support
- Added adaptive crawling with information foraging
- Added comprehensive browser automation
- Added session management and authentication
- Added PDF parsing and file processing
- Added advanced extraction strategies (CSS, XPath, LLM, clustering)
- Added chunking strategies for vector databases
- Extensive advanced options (browser config, caching, performance, filtering)

### v1.0.0 (Initial Release)
- Basic crawling operations
- Simple LLM extraction
- Vector chunking
