const Anthropic = require("@anthropic-ai/sdk");
const readline = require("readline");

const client = new Anthropic();

interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
}

const conversationHistory: ConversationMessage[] = [];

const systemPrompt = `You are an expert text analyzer with deep knowledge of linguistics and statistics. 
Your task is to analyze text provided by users and give detailed insights about:
1. Word frequency and distribution
2. Sentence structure and complexity
3. Text statistics (total words, unique words, average word length, etc.)
4. Common phrases and patterns
5. Readability metrics
6. Language characteristics and tone

Provide your analysis in a clear, structured format with specific numbers and insights.
When a user asks about text analysis, provide comprehensive statistics and insights.`;

async function analyzeText(userInput: string): Promise<string> {
  conversationHistory.push({
    role: "user",
    content: userInput,
  });

  const response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 8096,
    system: systemPrompt,
    messages: conversationHistory,
  });

  const assistantMessage =
    response.content[0].type === "text" ? response.content[0].text : "";

  conversationHistory.push({
    role: "assistant",
    content: assistantMessage,
  });

  return assistantMessage;
}

async function main(): Promise<void> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log("===========================================");
  console.log("       TEXT ANALYZER WITH AI INSIGHTS      ");
  console.log("===========================================");
  console.log(
    "\nWelcome! I'm your AI-powered text analyzer. I can help you analyze:"
  );
  console.log("- Word frequency and statistics");
  console.log("- Sentence structure and complexity");
  console.log("- Common phrases and patterns");
  console.log("- Readability metrics");
  console.log("- Language characteristics");
  console.log("\nYou can provide text in multiple ways:");
  console.log("1. Paste your text directly and ask for analysis");
  console.log("2. Ask follow-up questions about previous text");
  console.log("3. Compare different texts");
  console.log('\nType "exit" to quit.\n');

  const askQuestion = (): void => {
    rl.question("You: ", async (input: string) => {
      const userInput = input.trim();

      if (userInput.toLowerCase() === "exit") {
        console.log(
          "\nThank you for using the Text Analyzer. Goodbye!\n===========================================\n"
        );
        rl.close();
        return;
      }

      if (!userInput) {
        askQuestion();
        return;
      }

      try {
        console.log("\nAnalyzing...\n");
        const response = await analyzeText(userInput);
        console.log("Analyzer:", response);
        console.log("\n" + "-".repeat(45) + "\n");
        askQuestion();
      } catch (error) {
        if (error instanceof Error) {
          console.error("Error:", error.message);
        } else {
          console.error("An unknown error occurred");
        }
        askQuestion();
      }
    });
  };

  // Start with a demonstration
  console.log("Starting with a demonstration analysis...\n");
  try {
    const demoText = `The quick brown fox jumps over the lazy dog. This pangram contains every letter of the English alphabet at least once. Text analysis is fascinating because it reveals patterns in language that we might not notice at first glance. By examining word frequency, sentence structure, and other metrics, we can gain insights into writing style, complexity, and readability. Different texts reveal different characteristics - some are more formal and academic, while others are casual and conversational. The distribution of words, the average sentence length, and the vocabulary richness all contribute to the overall character of a piece of writing.`;

    const demoPrompt = `Please analyze the following text and provide detailed statistics and insights about it. Here's the text to analyze:\n\n"${demoText}"\n\nProvide comprehensive analysis including word count, unique words, average word length, sentence count, and any other relevant metrics.`;

    const demoAnalysis = await analyzeText(demoPrompt);
    console.log("Demo Analysis:\n", demoAnalysis);
    console.log("\n" + "-".repeat(45) + "\n");
  } catch (error) {
    if (error instanceof Error) {
      console.error("Error during demo:", error.message);
    } else {
      console.error("An unknown error occurred during demo");
    }
  }

  askQuestion();
}

main().catch((error) => {
  if (error instanceof Error) {
    console.error("Fatal error:", error.message);
  } else {
    console.error("An unknown fatal error occurred");
  }
  process.exit(1);
});