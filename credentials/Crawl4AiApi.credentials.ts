import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class Crawl4AiApi implements ICredentialType {
	name = 'crawl4AiApi';
	displayName = 'Crawl4AI API';
	documentationUrl = 'https://docs.crawl4ai.com';
	properties: INodeProperties[] = [
		{
			displayName: 'Crawl4AI Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'http://crawl4ai-full:8000',
			description: 'The base URL of your Crawl4AI Full API instance (internal Docker: http://crawl4ai-full:8000)',
			required: true,
		},
		// LLM Configuration Section
		{
			displayName: 'LLM Provider Type',
			name: 'llmProviderType',
			type: 'options',
			options: [
				{
					name: 'naga.ac AI Aggregator',
					value: 'naga',
					description: 'Use naga.ac for access to multiple AI providers (OpenAI, Anthropic, etc.)',
				},
				{
					name: 'OpenAI Direct',
					value: 'openai',
					description: 'Connect directly to OpenAI API',
				},
				{
					name: 'Anthropic Direct',
					value: 'anthropic',
					description: 'Connect directly to Anthropic API',
				},
				{
					name: 'Custom Endpoint',
					value: 'custom',
					description: 'Use a custom LLM API endpoint',
				},
			],
			default: 'naga',
			description: 'Select your LLM provider type',
		},
		{
			displayName: 'LLM Provider',
			name: 'llmProvider',
			type: 'string',
			default: 'openai/deepseek-v3.2-exp:free',
			description: 'LLM provider in format: provider/model (e.g., openai/gpt-4o-mini, anthropic/claude-3-5-sonnet)',
			placeholder: 'openai/gpt-4o-mini',
			required: true,
		},
		{
			displayName: 'API Token',
			name: 'apiToken',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			description: 'Your LLM API token (ng- prefix for naga.ac, sk- for OpenAI, etc.)',
			placeholder: 'ng-xxxxx or sk-xxxxx',
		},
		{
			displayName: 'LLM Base URL',
			name: 'llmBaseUrl',
			type: 'string',
			displayOptions: {
				show: {
					llmProviderType: ['naga', 'custom'],
				},
			},
			default: 'https://api.naga.ac/v1',
			description: 'Base URL for LLM API (naga.ac default: https://api.naga.ac/v1)',
		},
		{
			displayName: 'Temperature',
			name: 'temperature',
			type: 'number',
			default: 0.7,
			description: 'LLM temperature for creativity (0.0 = deterministic, 1.0 = creative)',
			typeOptions: {
				minValue: 0,
				maxValue: 2,
				numberPrecision: 1,
			},
		},
		// Proxy & Security Section
		{
			displayName: 'Proxy Settings',
			name: 'proxySettings',
			type: 'collection',
			placeholder: 'Add Proxy Configuration',
			default: {},
			options: [
				{
					displayName: 'Proxy URL',
					name: 'proxyUrl',
					type: 'string',
					default: '',
					description: 'Proxy server URL (http://proxy:8080 or socks5://proxy:1080)',
					placeholder: 'http://proxy.example.com:8080',
				},
				{
					displayName: 'Proxy Username',
					name: 'proxyUsername',
					type: 'string',
					default: '',
					description: 'Proxy authentication username',
				},
				{
					displayName: 'Proxy Password',
					name: 'proxyPassword',
					type: 'string',
					typeOptions: {
						password: true,
					},
					default: '',
					description: 'Proxy authentication password',
				},
			],
		},
		{
			displayName: 'Advanced Security',
			name: 'securitySettings',
			type: 'collection',
			placeholder: 'Add Security Options',
			default: {},
			options: [
				{
					displayName: 'SSL Certificate Path',
					name: 'sslCertPath',
					type: 'string',
					default: '',
					description: 'Path to custom SSL certificate for HTTPS verification',
					placeholder: '/path/to/cert.pem',
				},
				{
					displayName: 'Ignore HTTPS Errors',
					name: 'ignoreHttpsErrors',
					type: 'boolean',
					default: false,
					description: 'Whether to ignore SSL/TLS certificate errors',
				},
				{
					displayName: 'Custom Headers',
					name: 'customHeaders',
					type: 'fixedCollection',
					typeOptions: {
						multipleValues: true,
					},
					default: {},
					options: [
						{
							name: 'headers',
							displayName: 'Header',
							values: [
								{
									displayName: 'Name',
									name: 'name',
									type: 'string',
									default: '',
									description: 'Header name (e.g., Authorization)',
								},
								{
									displayName: 'Value',
									name: 'value',
									type: 'string',
									default: '',
									description: 'Header value',
								},
							],
						},
					],
				},
			],
		},
		// Session Management
		{
			displayName: 'Default Session Options',
			name: 'sessionOptions',
			type: 'collection',
			placeholder: 'Add Session Configuration',
			default: {},
			options: [
				{
					displayName: 'Session Timeout (seconds)',
					name: 'sessionTimeout',
					type: 'number',
					default: 3600,
					description: 'How long to keep browser sessions alive',
				},
				{
					displayName: 'Enable Session Persistence',
					name: 'enableSessionPersistence',
					type: 'boolean',
					default: false,
					description: 'Whether to persist sessions across crawls',
				},
			],
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/health',
			method: 'GET',
		},
	};
}
