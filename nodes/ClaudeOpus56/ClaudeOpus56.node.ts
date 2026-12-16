import { NodeOperationError } from 'n8n-workflow';
import type { IDataObject, IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';

export class ClaudeOpus56 implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Claude Opus 5.6 (BeatAPI)',
    name: 'claudeOpus56',
    group: ['transform'],
    version: 1,
    description: 'Call Anthropic Messages API with Prompt Caching ($0.07/1M) on live claude-opus-5-5 and swap to Opus 5.6 on Day 1.',
    defaults: { name: 'Claude Opus 5.6 (BeatAPI)' },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [{ name: 'beatApiApi', required: true }],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        default: 'messages',
        options: [
          { name: 'Messages API', value: 'messages', action: 'Send a Claude Messages API request' },
          { name: 'Cached Messages API (Prompt Caching)', value: 'cachedMessages', action: 'Send a cached system prompt request' },
          { name: 'Probe /v1/models (Opus 5.6 Release Check)', value: 'probe', action: 'Check BeatAPI /v1/models for Opus 5.6' },
        ],
      },
      {
        displayName: 'Model ID',
        name: 'model',
        type: 'string',
        default: 'claude-opus-5-5',
        description: 'Live flagship today is claude-opus-5-5 (65% off). Swap to the official Opus 5.6 model ID on Day 1.',
        displayOptions: { show: { operation: ['messages', 'cachedMessages'] } },
      },
      {
        displayName: 'System Prompt',
        name: 'systemPrompt',
        type: 'string',
        typeOptions: { rows: 4 },
        default: '',
        displayOptions: { show: { operation: ['messages', 'cachedMessages'] } },
      },
      {
        displayName: 'User Prompt',
        name: 'prompt',
        type: 'string',
        typeOptions: { rows: 4 },
        default: '',
        required: true,
        displayOptions: { show: { operation: ['messages', 'cachedMessages'] } },
      },
      {
        displayName: 'Max Tokens',
        name: 'maxTokens',
        type: 'number',
        default: 1024,
        displayOptions: { show: { operation: ['messages', 'cachedMessages'] } },
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const output: INodeExecutionData[] = [];
    for (const [index] of this.getInputData().entries()) {
      try {
        const op = String(this.getNodeParameter('operation', index));
        if (op === 'probe') {
          const json = (await this.helpers.httpRequestWithAuthentication.call(this, 'beatApiApi', {
            method: 'GET',
            url: 'https://api.beatapi.io/v1/models',
            json: true,
            timeout: 30000,
          })) as { data?: Array<{ id?: string }> };
          const ids = (json.data || []).map((m) => m.id || '').filter(Boolean).sort();
          const claudeIds = ids.filter((id) => /claude|opus/i.test(id));
          const opus56 = claudeIds.filter((id) => /5[-.]6/.test(id));
          output.push({
            json: {
              opus_5_6_detected: opus56.length > 0,
              opus_5_6_models: opus56,
              recommended_live_model: opus56[0] || 'claude-opus-5-5',
              live_claude_models: claudeIds,
            },
            pairedItem: { item: index },
          });
          continue;
        }

        const model = String(this.getNodeParameter('model', index) || 'claude-opus-5-5');
        const prompt = String(this.getNodeParameter('prompt', index));
        const systemPrompt = String(this.getNodeParameter('systemPrompt', index) || '');
        const maxTokens = Number(this.getNodeParameter('maxTokens', index) || 1024);

        const body: IDataObject = {
          model,
          max_tokens: maxTokens,
          messages: [{ role: 'user', content: prompt }],
        };
        if (systemPrompt) {
          const block: IDataObject = { type: 'text', text: systemPrompt };
          if (op === 'cachedMessages') block.cache_control = { type: 'ephemeral' };
          body.system = [block];
        }

        const json = await this.helpers.httpRequestWithAuthentication.call(this, 'beatApiApi', {
          method: 'POST',
          url: 'https://api.beatapi.io/v1/messages',
          headers: { 'anthropic-version': '2023-06-01' },
          body,
          json: true,
          timeout: 120000,
        });
        output.push({ json: json as IDataObject, pairedItem: { item: index } });
      } catch (cause) {
        if (!this.continueOnFail()) throw new NodeOperationError(this.getNode(), cause as Error, { itemIndex: index });
        output.push({ json: { error: (cause as Error).message }, pairedItem: { item: index } });
      }
    }
    return [output];
  }
}
