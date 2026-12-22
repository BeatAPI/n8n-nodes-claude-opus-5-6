import { NodeOperationError } from 'n8n-workflow';
import type { IDataObject, IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';

export const OPUS_5_6_MODEL = 'claude-opus-5-6';
export const SONNET_5_6_MODEL = 'claude-sonnet-5-6';
export const DEFAULT_MODEL = OPUS_5_6_MODEL;

export function classifyClaudeModels(ids: string[], defaultModel: string = DEFAULT_MODEL) {
  const cleanIds = ids.filter((id) => typeof id === 'string' && id.length > 0).sort();
  const claudeIds = cleanIds.filter((id) => /claude|opus|sonnet/i.test(id));
  const opus56 = cleanIds.filter((id) => id === OPUS_5_6_MODEL);
  const sonnet56 = cleanIds.filter((id) => id === SONNET_5_6_MODEL);
  const opusDetected = opus56.length > 0;
  const sonnetDetected = sonnet56.length > 0;
  const recommended = opusDetected ? OPUS_5_6_MODEL : (sonnetDetected ? SONNET_5_6_MODEL : null);
  return {
    opus_5_6_detected: opusDetected,
    sonnet_5_6_detected: sonnetDetected,
    opus_5_6_models: opus56,
    sonnet_5_6_models: sonnet56,
    recommended_model: recommended,
    default_model: defaultModel,
    live_claude_models: claudeIds,
  };
}

export class ClaudeOpus56 implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Claude Opus 5.6 (BeatAPI)',
    name: 'claudeOpus56',
    group: ['transform'],
    version: 1,
    description: 'Call LIVE Claude Opus 5.6 ($1.40/$7.00) & Sonnet 5.6 ($0.70/$3.50) via BeatAPI Anthropic Messages API with $0.07/1M Prompt Caching (65% off).',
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
          { name: 'List /v1/models (Live Claude 5.6 Check)', value: 'probe', action: 'List live Claude 5.6 models on BeatAPI' },
        ],
      },
      {
        displayName: 'Model ID',
        name: 'model',
        type: 'options',
        default: 'claude-opus-5-6',
        description: 'Both claude-opus-5-6 ($1.40/$7.00) and claude-sonnet-5-6 ($0.70/$3.50) are LIVE on BeatAPI at 65% off official rates.',
        options: [
          { name: 'Claude Opus 5.6 (LIVE · $1.40/$7.00 · 65% Off)', value: 'claude-opus-5-6' },
          { name: 'Claude Sonnet 5.6 (LIVE · $0.70/$3.50 · 65% Off)', value: 'claude-sonnet-5-6' },
          { name: 'Claude Opus 5.5 (Legacy Parallel · $1.40/$7.00)', value: 'claude-opus-5-5' },
          { name: 'Claude Sonnet 5.5 (Legacy Parallel · $0.70/$3.50)', value: 'claude-sonnet-5-5' },
        ],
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
            url: 'https://direct.beatapi.io/v1/models',
            json: true,
            timeout: 30000,
          })) as { data?: Array<{ id?: string }> };
          const ids = (json.data || []).map((m) => m.id || '').filter(Boolean);
          output.push({
            json: classifyClaudeModels(ids, DEFAULT_MODEL) as unknown as IDataObject,
            pairedItem: { item: index },
          });
          continue;
        }

        const model = String(this.getNodeParameter('model', index) || 'claude-opus-5-6');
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
          url: 'https://direct.beatapi.io/v1/messages',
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
