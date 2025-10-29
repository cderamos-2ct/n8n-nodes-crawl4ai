import {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	IDataObject,
	NodeOperationError,
} from 'n8n-workflow';

export class Crawl4Ai implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Crawl4AI',
		name: 'crawl4Ai',
		icon: 'file:crawl4ai.svg',
		group: ['transform'],
		version: 2,
		subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
		description: 'Advanced web scraping and data extraction using Crawl4AI v0.7.x',
		defaults: {
			name: 'Crawl4AI',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'crawl4AiApi',
				required: true,
			},
		],
		properties: [
			// Resource Selection
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Crawler',
						value: 'crawler',
						description: 'Simple, deep, adaptive, and multi-URL crawling',
					},
					{
						name: 'Extraction',
						value: 'extraction',
						description: 'CSS, XPath, LLM, and schema-based extraction',
					},
					{
						name: 'Browser',
						value: 'browser',
						description: 'JavaScript execution, screenshots, PDF generation',
					},
					{
						name: 'Content',
						value: 'content',
						description: 'Markdown generation, chunking, media extraction',
					},
				],
				default: 'crawler',
			},

			// CRAWLER OPERATIONS
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['crawler'],
					},
				},
				options: [
					{
						name: 'Simple Crawl',
						value: 'simpleCrawl',
						description: 'Basic single URL crawling with markdown output',
						action: 'Crawl a single URL',
					},
					{
						name: 'Deep Crawl',
						value: 'deepCrawl',
						description: 'Multi-level link following with depth control',
						action: 'Deep crawl with link following',
					},
					{
						name: 'Adaptive Crawl',
						value: 'adaptiveCrawl',
						description: 'Intelligent crawling that stops when sufficient data is collected',
						action: 'Adaptive crawl with auto-stop',
					},
					{
						name: 'Multi-URL Crawl',
						value: 'multiUrlCrawl',
						description: 'Parallel crawling of multiple URLs',
						action: 'Crawl multiple URLs in parallel',
					},
				],
				default: 'simpleCrawl',
			},

			// EXTRACTION OPERATIONS
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['extraction'],
					},
				},
				options: [
					{
						name: 'CSS Extraction',
						value: 'cssExtraction',
						description: 'Extract data using CSS selectors',
						action: 'Extract with CSS selectors',
					},
					{
						name: 'LLM Extraction',
						value: 'llmExtraction',
						description: 'Use LLM to extract structured data',
						action: 'Extract with LLM',
					},
					{
						name: 'JSON Schema Extraction',
						value: 'jsonSchemaExtraction',
						description: 'Extract data matching a JSON schema',
						action: 'Extract with JSON schema',
					},
				],
				default: 'cssExtraction',
			},

			// BROWSER OPERATIONS
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['browser'],
					},
				},
				options: [
					{
						name: 'Execute JavaScript',
						value: 'executeJs',
						description: 'Run custom JavaScript on the page',
						action: 'Execute JavaScript code',
					},
					{
						name: 'Screenshot',
						value: 'screenshot',
						description: 'Capture page screenshot',
						action: 'Take screenshot',
					},
					{
						name: 'Generate PDF',
						value: 'generatePdf',
						description: 'Export page as PDF',
						action: 'Generate PDF',
					},
				],
				default: 'executeJs',
			},

			// CONTENT OPERATIONS
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['content'],
					},
				},
				options: [
					{
						name: 'Generate Markdown',
						value: 'generateMarkdown',
						description: 'Convert page to clean markdown',
						action: 'Generate markdown',
					},
					{
						name: 'Chunk Content',
						value: 'chunkContent',
						description: 'Split content into manageable chunks',
						action: 'Chunk content',
					},
					{
						name: 'Extract Media',
						value: 'extractMedia',
						description: 'Get all images, videos, audio',
						action: 'Extract media',
					},
				],
				default: 'generateMarkdown',
			},

			// URL Input
			{
				displayName: 'URL',
				name: 'url',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['crawler', 'extraction', 'browser', 'content'],
					},
					hide: {
						operation: ['multiUrlCrawl'],
					},
				},
				description: 'The URL to crawl or process',
				placeholder: 'https://example.com',
			},

			// URLs Input (for multi-URL crawl)
			{
				displayName: 'URLs',
				name: 'urls',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['crawler'],
						operation: ['multiUrlCrawl'],
					},
				},
				description: 'Multiple URLs separated by newlines or commas',
				placeholder: 'https://example.com/page1\nhttps://example.com/page2',
				typeOptions: {
					rows: 4,
				},
			},

			// Adaptive Crawl Parameters
			{
				displayName: 'Search Query',
				name: 'adaptiveQuery',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['crawler'],
						operation: ['adaptiveCrawl'],
					},
				},
				description: 'The question or query that guides the adaptive crawling',
				placeholder: 'What are the pricing plans for this product?',
				typeOptions: {
					rows: 2,
				},
			},
			{
				displayName: 'Max Crawl Depth',
				name: 'maxDepth',
				type: 'number',
				default: 3,
				displayOptions: {
					show: {
						resource: ['crawler'],
						operation: ['adaptiveCrawl', 'deepCrawl'],
					},
				},
				description: 'Maximum depth to follow links (1-10)',
				typeOptions: {
					minValue: 1,
					maxValue: 10,
				},
			},
			{
				displayName: 'Minimum Confidence',
				name: 'minConfidence',
				type: 'number',
				default: 0.7,
				displayOptions: {
					show: {
						resource: ['crawler'],
						operation: ['adaptiveCrawl'],
					},
				},
				description: 'Minimum confidence score to stop crawling (0.0-1.0)',
				typeOptions: {
					minValue: 0,
					maxValue: 1,
					numberPrecision: 2,
				},
			},
			{
				displayName: 'Max Pages',
				name: 'maxPages',
				type: 'number',
				default: 100,
				displayOptions: {
					show: {
						resource: ['crawler'],
						operation: ['deepCrawl', 'adaptiveCrawl'],
					},
				},
				description: 'Maximum total pages to crawl (safety limit, 10-5000)',
				typeOptions: {
					minValue: 10,
					maxValue: 5000,
				},
			},
			{
				displayName: 'Max Links Per Page',
				name: 'maxLinksPerPage',
				type: 'number',
				default: 100,
				displayOptions: {
					show: {
						resource: ['crawler'],
						operation: ['deepCrawl', 'adaptiveCrawl'],
					},
				},
				description: 'Maximum links to check per page (10-1000)',
				typeOptions: {
					minValue: 10,
					maxValue: 1000,
				},
			},
			{
				displayName: 'Max Concurrent',
				name: 'maxConcurrent',
				type: 'number',
				default: 3,
				displayOptions: {
					show: {
						resource: ['crawler'],
						operation: ['deepCrawl', 'adaptiveCrawl'],
					},
				},
				description: 'Concurrent crawls for parallel processing (1-10)',
				typeOptions: {
					minValue: 1,
					maxValue: 10,
				},
			},

			// LLM Extraction Instruction
			{
				displayName: 'Extraction Instruction',
				name: 'llmInstruction',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['extraction'],
						operation: ['llmExtraction', 'jsonSchemaExtraction'],
					},
				},
				description: 'Instructions for the LLM on what to extract',
				placeholder: 'Extract product name, price, description, and features as JSON',
				typeOptions: {
					rows: 4,
				},
			},

			// JSON Schema
			{
				displayName: 'JSON Schema',
				name: 'jsonSchema',
				type: 'json',
				default: '{}',
				displayOptions: {
					show: {
						resource: ['extraction'],
						operation: ['jsonSchemaExtraction'],
					},
				},
				description: 'JSON schema defining the structure to extract',
				placeholder: '{"type": "object", "properties": {"title": {"type": "string"}}}',
			},

			// CSS Selectors
			{
				displayName: 'CSS Selector',
				name: 'cssSelector',
				type: 'string',
				default: '',
				displayOptions: {
					show: {
						resource: ['extraction'],
						operation: ['cssExtraction'],
					},
				},
				description: 'CSS selector to target specific content',
				placeholder: '.product-list .item',
			},

			// JavaScript Code
			{
				displayName: 'JavaScript Code',
				name: 'jsCode',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['browser'],
						operation: ['executeJs'],
					},
				},
				description: 'JavaScript code to execute on the page',
				placeholder: 'window.scrollTo(0, document.body.scrollHeight);\nreturn document.title;',
				typeOptions: {
					rows: 5,
				},
			},

			// Screenshot Options
			{
				displayName: 'Screenshot Type',
				name: 'screenshotType',
				type: 'options',
				options: [
					{ name: 'Full Page', value: 'fullPage' },
					{ name: 'Visible Area', value: 'viewport' },
				],
				default: 'fullPage',
				displayOptions: {
					show: {
						resource: ['browser'],
						operation: ['screenshot'],
					},
				},
			},

			// PDF Format
			{
				displayName: 'PDF Format',
				name: 'pdfFormat',
				type: 'options',
				options: [
					{ name: 'Letter', value: 'Letter' },
					{ name: 'A4', value: 'A4' },
				],
				default: 'A4',
				displayOptions: {
					show: {
						resource: ['browser'],
						operation: ['generatePdf'],
					},
				},
			},

			// Chunking Strategy
			{
				displayName: 'Chunking Strategy',
				name: 'chunkingStrategy',
				type: 'options',
				options: [
					{ name: 'Semantic', value: 'semantic', description: 'Split by semantic boundaries' },
					{ name: 'Fixed Size', value: 'fixed', description: 'Fixed character size' },
				],
				default: 'semantic',
				displayOptions: {
					show: {
						resource: ['content'],
						operation: ['chunkContent'],
					},
				},
			},

			// Output Options (for controlling data size)
			{
				displayName: 'Output Mode',
				name: 'outputMode',
				type: 'options',
				default: 'lightweight',
				description: 'Choose what data to return (lighter = faster, no n8n crashes)',
				options: [
					{
						name: 'Lightweight (Markdown Only)',
						value: 'lightweight',
						description: 'URL + Markdown + Metadata (best for deep crawls, ~5KB per page)',
					},
					{
						name: 'Standard (+ Links)',
						value: 'standard',
						description: 'Markdown + Links + Metadata (~10KB per page)',
					},
					{
						name: 'Complete (All Data)',
						value: 'complete',
						description: 'HTML + Markdown + Links + Media (~50KB per page)',
					},
					{
						name: 'Custom',
						value: 'custom',
						description: 'Choose exactly what to include',
					},
				],
			},

			// Advanced Options
			{
				displayName: 'Advanced Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						outputMode: ['custom'],
					},
				},
				options: [
					{
						displayName: 'Cache Mode',
						name: 'cacheMode',
						type: 'options',
						options: [
							{ name: 'Enabled', value: 'enabled' },
							{ name: 'Disabled', value: 'disabled' },
							{ name: 'Bypass', value: 'bypass' },
						],
						default: 'enabled',
					},
					{
						displayName: 'Page Timeout (ms)',
						name: 'pageTimeout',
						type: 'number',
						default: 30000,
					},
					{
						displayName: 'Headless Mode',
						name: 'headless',
						type: 'boolean',
						default: true,
					},
					{
						displayName: 'User Agent',
						name: 'userAgent',
						type: 'string',
						default: '',
					},
					{
						displayName: 'Wait For',
						name: 'waitFor',
						type: 'string',
						default: '',
						description: 'CSS selector to wait for before extracting',
					},
					{
						displayName: 'Word Count Threshold',
						name: 'wordCountThreshold',
						type: 'number',
						default: 10,
					},
					{
						displayName: 'Remove Overlay Elements',
						name: 'removeOverlays',
						type: 'boolean',
						default: true,
					},
					{
						displayName: 'Include HTML',
						name: 'includeHtml',
						type: 'boolean',
						default: false,
						description: 'Include full HTML (warning: very large data for deep crawls)',
					},
					{
						displayName: 'Include Cleaned HTML',
						name: 'includeCleanedHtml',
						type: 'boolean',
						default: false,
						description: 'Include cleaned HTML (warning: large data)',
					},
					{
						displayName: 'Include Links',
						name: 'includeLinks',
						type: 'boolean',
						default: false,
						description: 'Include extracted links (disable for deep crawls to reduce data)',
					},
					{
						displayName: 'Include Media',
						name: 'includeMedia',
						type: 'boolean',
						default: false,
						description: 'Include media URLs (disable to reduce data)',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const credentials = await this.getCredentials('crawl4AiApi');
		const baseUrl = credentials.baseUrl as string;

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;
				const outputMode = this.getNodeParameter('outputMode', i, 'lightweight') as string;
				const options = this.getNodeParameter('options', i, {}) as IDataObject;

				let url = '';
				let urls: string[] = [];

				// Get URL(s)
				if (operation !== 'multiUrlCrawl') {
					url = this.getNodeParameter('url', i) as string;
					urls = [url];
				} else {
					const urlsString = this.getNodeParameter('urls', i) as string;
					urls = urlsString.split(/[\n,]+/).map(u => u.trim()).filter(u => u);
				}

				// Build base request
				const body: IDataObject = {
					urls,
					word_count_threshold: options.wordCountThreshold || 10,
					bypass_cache: options.cacheMode === 'bypass',
				};

				// Add common options
				if (options.pageTimeout) body.page_timeout = options.pageTimeout;
				if (options.headless !== undefined) body.headless = options.headless;
				if (options.userAgent) body.user_agent = options.userAgent;
				if (options.waitFor) body.wait_for = options.waitFor;
				if (options.removeOverlays) body.remove_overlay_elements = true;
				
				// Data reduction options based on output mode
				if (outputMode === 'custom') {
					body.include_html = options.includeHtml || false;
					body.include_cleaned_html = options.includeCleanedHtml || false;
					body.include_links = options.includeLinks || false;
					body.include_media = options.includeMedia || false;
				} else if (outputMode === 'lightweight') {
					// Markdown + Metadata only (~5KB per page)
					body.include_html = false;
					body.include_cleaned_html = false;
					body.include_links = false;
					body.include_media = false;
				} else if (outputMode === 'standard') {
					// Markdown + Links + Metadata (~10KB per page)
					body.include_html = false;
					body.include_cleaned_html = false;
					body.include_links = true;
					body.include_media = false;
				} else if (outputMode === 'complete') {
					// Everything (~50KB per page)
					body.include_html = true;
					body.include_cleaned_html = true;
					body.include_links = true;
					body.include_media = true;
				}

				// Handle operations
				if (resource === 'crawler') {
					if (operation === 'deepCrawl') {
						const maxDepth = this.getNodeParameter('maxDepth', i, 3) as number;
						const maxPages = this.getNodeParameter('maxPages', i, 100) as number;
						const maxConcurrent = this.getNodeParameter('maxConcurrent', i, 3) as number;
						const maxLinksPerPage = this.getNodeParameter('maxLinksPerPage', i, 100) as number;
						body.deep_crawl = true;
						body.max_depth = maxDepth;
						body.max_pages = maxPages;
						body.max_concurrent = maxConcurrent;
						body.max_links_per_page = maxLinksPerPage;
					} else if (operation === 'adaptiveCrawl') {
						const query = this.getNodeParameter('adaptiveQuery', i) as string;
						const maxDepth = this.getNodeParameter('maxDepth', i, 3) as number;
						const maxPages = this.getNodeParameter('maxPages', i, 100) as number;
						const maxConcurrent = this.getNodeParameter('maxConcurrent', i, 3) as number;
						const maxLinksPerPage = this.getNodeParameter('maxLinksPerPage', i, 100) as number;
						const minConfidence = this.getNodeParameter('minConfidence', i, 0.7) as number;
						body.adaptive_crawl = true;
						body.query = query;
						body.max_depth = maxDepth;
						body.max_pages = maxPages;
						body.max_concurrent = maxConcurrent;
						body.max_links_per_page = maxLinksPerPage;
						body.min_confidence = minConfidence;
					}
				} else if (resource === 'extraction') {
					if (operation === 'cssExtraction') {
						const cssSelector = this.getNodeParameter('cssSelector', i) as string;
						body.css_selector = cssSelector;
					} else if (operation === 'llmExtraction' || operation === 'jsonSchemaExtraction') {
						const instruction = this.getNodeParameter('llmInstruction', i) as string;
						body.extraction_strategy = 'LLMExtractionStrategy';
						body.provider = credentials.llmProvider as string;
						body.api_token = credentials.apiToken as string;
						body.llm_base_url = credentials.llmBaseUrl as string;
						body.temperature = credentials.temperature as number;
						body.instruction = instruction;

						if (operation === 'jsonSchemaExtraction') {
							const schemaString = this.getNodeParameter('jsonSchema', i) as string;
							body.extraction_schema = JSON.parse(schemaString);
						}
					}
				} else if (resource === 'browser') {
					if (operation === 'executeJs') {
						const jsCode = this.getNodeParameter('jsCode', i) as string;
						body.js_code = jsCode;
						body.execute_js = true;
					} else if (operation === 'screenshot') {
						const screenshotType = this.getNodeParameter('screenshotType', i) as string;
						body.screenshot = true;
						body.screenshot_full_page = screenshotType === 'fullPage';
					} else if (operation === 'generatePdf') {
						const pdfFormat = this.getNodeParameter('pdfFormat', i) as string;
						body.pdf = true;
						body.pdf_format = pdfFormat;
					}
				} else if (resource === 'content') {
					if (operation === 'chunkContent') {
						const strategy = this.getNodeParameter('chunkingStrategy', i) as string;
						body.chunking_strategy = strategy;
					} else if (operation === 'extractMedia') {
						body.extract_media = true;
					}
				}

				// Make request
				const response = await this.helpers.request({
					method: 'POST',
					url: `${baseUrl}/crawl`,
					body,
					json: true,
				});

				// Process response
				if (response.results && response.results.length > 0) {
					for (const result of response.results) {
						// Handle extraction operations
						let extractedContent = result.extracted_content;
						if (extractedContent && typeof extractedContent === 'string') {
							try {
								extractedContent = JSON.parse(extractedContent);
							} catch (e) {
								// Keep as string
							}
						}

						// Handle chunking - output each chunk as separate item
						if (operation === 'chunkContent' && result.chunks && Array.isArray(result.chunks)) {
							for (const chunk of result.chunks) {
								returnData.push({
									json: {
										chunk_id: chunk.chunk_id,
										content: chunk.content || chunk.text,
										metadata: chunk.metadata || {},
										source_url: result.url,
									},
									pairedItem: { item: i },
								});
							}
						} else {
							returnData.push({
								json: {
									url: result.url,
									success: result.success,
									markdown: result.markdown || '',
									html: result.html || '',
									cleaned_html: result.cleaned_html || '',
									metadata: result.metadata || {},
									links: result.links || [],
									media: result.media || {},
									screenshot: result.screenshot || null,
									pdf: result.pdf || null,
									extracted_data: extractedContent || null,
								},
								pairedItem: { item: i },
							});
						}
					}
				} else {
					throw new NodeOperationError(this.getNode(), 'No results returned from Crawl4AI');
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: {
							error: error.message,
						},
						pairedItem: { item: i },
					});
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}

