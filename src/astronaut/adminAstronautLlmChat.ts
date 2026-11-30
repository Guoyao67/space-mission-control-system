import request from 'sync-request';
import HTTPError from 'http-errors';
import { getData, setData } from '../dataStore';
import { getActiveLaunchByAstronautId } from '../bonusHelper';
import { saveData } from '../dataPersistence';

interface OpenRouterResponse {
  error?: {
    message?: string;
  };
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

export function adminAstronautLlmChat(astronautId: number, messageRequest: string): { messageResponse: string } {
  const data = getData();

  const astronaut = data.astronauts.find((a) => a.astronautId === astronautId);
  if (!astronaut) {
    throw HTTPError(400, `astronautId ${astronautId} is invalid`);
  }

  const activeLaunch = getActiveLaunchByAstronautId(astronautId);

  if (typeof messageRequest !== 'string' || messageRequest.trim().length === 0) {
    throw HTTPError(400, 'messageRequest must be a non-empty string');
  }

  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw HTTPError(500, 'OpenRouter API key is not configured');
  }
  const prePrompt = 'You are an astronaut assistant. Only answer topics related to space missions, launches, orbits, payloads, spacecraft operations, and astronaut safety. If the question is unrelated to space missions, politely refuse and ask for a mission-related question.';
  const userMessage = messageRequest.trim();

  const bodyToString = (body: Buffer | string | undefined): string => {
    if (!body) {
      return '';
    }
    if (typeof body === 'string') {
      return body;
    }
    return body.toString();
  };

  const sendOpenRouterRequest = (): OpenRouterResponse => {
    const messages = [
      {
        role: 'user',
        content: `${prePrompt}\n\nUser question: ${userMessage}`
      }
    ];

    const res = request('POST', 'https://openrouter.ai/api/v1/chat/completions', {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      json: {
        model: 'google/gemma-3n-e2b-it:free',
        messages
      }
    });

    return JSON.parse(res.getBody() as string) as OpenRouterResponse;
  };

  let output: OpenRouterResponse;
  try {
    output = sendOpenRouterRequest();
  } catch (err: unknown) {
    const requestError = err as { statusCode?: number; body?: Buffer | string; message?: string };

    if (requestError.statusCode === 429) {
      return { messageResponse: 'LLM provider rate limit reached. Please retry in a minute.' };
    }

    let providerMessage = requestError.message ?? 'Request failed';
    if (requestError.body) {
      try {
        const rawBody = bodyToString(requestError.body);
        const parsedBody = JSON.parse(rawBody) as OpenRouterResponse;
        if (parsedBody.error && parsedBody.error.message) {
          providerMessage = parsedBody.error.message;
        }
      } catch {
        // Keep fallback message.
      }
    }

    return { messageResponse: `LLM provider request failed: ${providerMessage}` };
  }

  if (output.error) {
    return { messageResponse: `LLM provider returned an error: ${output.error.message ?? 'Unknown error'}` };
  }

  const messageResponse = output.choices?.[0]?.message?.content?.trim();
  if (!messageResponse) {
    return { messageResponse: 'LLM response was empty. Please try another mission-related question.' };
  }

  const getNextMessageId = () => {
    const allMessages = (data.messageHistory ?? []).flatMap((singleHistory) => singleHistory.messageLog);

    if (allMessages.length === 0) {
      return 1;
    }

    return Math.max(...allMessages.map((singleMessage) => singleMessage.messageId)) + 1;
  };

  const currentTime = Math.floor(Date.now() / 1000);
  const launchHistory = (data.messageHistory ?? []).find(
    (singleHistory) => singleHistory.launchId === activeLaunch.launchId
  );

  const astronautMessageId = getNextMessageId();
  const chatbotMessageId = astronautMessageId + 1;

  const astronautMessage = {
    astronautId,
    messageId: astronautMessageId,
    chatbotResponse: false,
    messageContent: userMessage,
    timeSent: currentTime
  };

  const chatbotMessage = {
    astronautId,
    messageId: chatbotMessageId,
    chatbotResponse: true,
    messageContent: messageResponse,
    timeSent: currentTime
  };

  if (!data.messageHistory) {
    data.messageHistory = [];
  }

  if (launchHistory) {
    launchHistory.messageLog.push(astronautMessage, chatbotMessage);
  } else {
    data.messageHistory.push({
      launchId: activeLaunch.launchId,
      messageLog: [astronautMessage, chatbotMessage]
    });
  }

  setData(data);
  saveData();

  return { messageResponse };
}
