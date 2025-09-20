# server/server.py

from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import AutoTokenizer, AutoModelForCausalLM
import torch

# Initialize the Flask App (the web server framework)
app = Flask(__name__)
CORS(app) # Allows your React frontend (on a different port) to connect

# Load the AI Model and Tokenizer
# This happens only once when you start the server.
# The first time you run this, it will download the model (several GBs).
print("Loading IBM Granite model... This may take several minutes.")
tokenizer = AutoTokenizer.from_pretrained("ibm-granite/granite-3.3-2b-instruct")
model = AutoModelForCausalLM.from_pretrained("ibm-granite/granite-3.3-2b-instruct")
print("Model loaded successfully!")


# Define the API endpoint that our React app will call
@app.route('/api/generate', methods=['POST'])
def generate_text():
    try:
        # Get the 'context' and 'question' sent from the React app
        data = request.get_json()
        context = data.get('context')
        question = data.get('question')

        if not context or not question:
            return jsonify({'error': 'Context and question are required.'}), 400

        # Create the specific, instructional prompt for your project's needs
        prompt = f"""INSTRUCTION: Use the following context to answer the question. Your answer must be based only on the information provided in the context.

CONTEXT:
{context}

QUESTION:
{question}

ANSWER:"""

        # Prepare the prompt for the model
        messages = [{"role": "user", "content": prompt}]
        inputs = tokenizer.apply_chat_template(
            messages,
            add_generation_prompt=True,
            tokenize=True,
            return_dict=True,
            return_tensors="pt",
        )

        # Generate the response
        outputs = model.generate(**inputs, max_new_tokens=500)
        
        # Decode the response into readable text
        generated_text = tokenizer.decode(outputs[0][inputs["input_ids"].shape[-1]:], skip_special_tokens=True)

        # Send the final, clean answer back to the React app
        return jsonify({'answer': generated_text.strip()})

    except Exception as e:
        print(f"An error occurred: {e}")
        return jsonify({'error': 'Failed to generate response from the model.'}), 500

# Start the server when the script is run
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)