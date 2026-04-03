const Groq = require('groq-sdk');
const readline = require('readline-sync');
require('dotenv').config();

const apiKey = process.env.GROQ_API_KEY;

if (!apiKey) {
  console.error('Error: GROQ_API_KEY is not defined in your .env file.');
  console.log('Please copy .env.example to .env and add your Groq API key.');
  process.exit(1);
}

const groq = new Groq({
  apiKey: apiKey,
});

async function main() {
  console.log('--- Groq Chatbot Agent ---');
  console.log('Type "exit" or "quit" to stop the chat.');
  console.log('---------------------------');

  const messages = [];

  while (true) {
    const userInput = readline.question('You: ');

    if (userInput.toLowerCase() === 'exit' || userInput.toLowerCase() === 'quit') {
      console.log('Goodbye!');
      break;
    }

    messages.push({ role: 'user', content: userInput });

    try {
      const chatCompletion = await groq.chat.completions.create({
        messages: messages,
        model: 'llama-3.3-70b-versatile',
      });

      const assistantMessage = chatCompletion.choices[0].message.content;
      console.log(`Groq: ${assistantMessage}`);

      messages.push({ role: 'assistant', content: assistantMessage });
    } catch (error) {
      console.error('Error calling Groq API:', error.message);
    }
  }
}

main();
