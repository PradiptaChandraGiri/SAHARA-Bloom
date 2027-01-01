// Adapted from AgentScope pipelineVoiceSession.ts (Apache-2.0).
// Bloom uses only the state type and replaces the transport with browser speech.
export type PipelineVoiceState =
	| 'idle'
	| 'connecting'
	| 'listening'
	| 'transcribing'
	| 'thinking'
	| 'speaking'
	| 'awaiting_confirmation'
	| 'stopping'
	| 'error';
