import type { IAuthenticateGeneric, ICredentialType, INodeProperties } from 'n8n-workflow';

export class BeatApiApi implements ICredentialType {
  name = 'beatApiApi';
  displayName = 'BeatAPI API';
  documentationUrl = 'https://docs.beatapi.io/api-reference/text-api/claude-messages';
  properties: INodeProperties[] = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      required: true,
    },
  ];
  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: {
        Authorization: '=Bearer {{$credentials.apiKey}}',
        'x-api-key': '={{$credentials.apiKey}}',
      },
    },
  };
}
