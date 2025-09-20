// services/ibmAiService.ts

// Defines the structure of the answer we expect from our Python server
interface GraniteResponse {
  answer: string;
}

export const getAnswerFromGranite = async (context: string, question: string): Promise<GraniteResponse> => {
  try {
    // This URL points directly to the Python Flask server we will build
    const response = await fetch('http://localhost:5000/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ context, question }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'An error occurred while fetching the answer.');
    }

    const data: GraniteResponse = await response.json();
    return data;

  } catch (error) {
    console.error("Failed to get answer from backend service:", error);
    throw error;
  }
};