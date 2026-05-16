import os
import logging
from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import openai
from models import db, Message

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Configure OpenAI client for the provided relay
client = openai.OpenAI(
    api_key=os.getenv("DASHSCOPE_API_KEY"),
    base_url=os.getenv("DASHSCOPE_BASE_URL") + "/v1"
)

app = Flask(__name__)
PORT = int(os.getenv("PORT", 8207))
CORS(app)

# Database configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'data', 'chat.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

# Initialize database
with app.app_context():
    db.create_all()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        user_message = data.get('message')
        if not user_message:
            return jsonify({'error': '消息内容不能为空'}), 400

        # Save user message
        new_msg = Message(role='user', content=user_message)
        db.session.add(new_msg)
        db.session.commit()

        # Get conversation history for context (last 10 messages)
        history = Message.query.order_by(Message.timestamp.desc()).limit(11).all()
        history.reverse() # Sort by oldest first
        
        messages = [{'role': 'system', 'content': 'You are a helpful assistant.'}]
        for msg in history:
            messages.append({'role': msg.role, 'content': msg.content})

        # Call AI Model (using OpenAI compatible client)
        response = client.chat.completions.create(
            model='qwen-turbo',
            messages=messages
        )

        if response.choices:
            bot_reply = response.choices[0].message.content
            # Save bot message
            bot_msg = Message(role='assistant', content=bot_reply)
            db.session.add(bot_msg)
            db.session.commit()
            
            return jsonify({
                'reply': bot_reply,
                'status': 'success'
            })
        else:
            logger.error(f"AI Error: No choices in response")
            return jsonify({'error': "AI 接口返回空结果"}), 500

    except Exception as e:
        logger.exception("Unexpected error occurred in /api/chat")
        return jsonify({'error': '服务器发生内部错误，请稍后再试'}), 500

@app.route('/api/history', methods=['GET'])
def get_history():
    try:
        messages = Message.query.order_by(Message.timestamp.asc()).all()
        return jsonify([msg.to_dict() for msg in messages])
    except Exception as e:
        logger.exception("Error fetching history")
        return jsonify({'error': '无法加载历史记录'}), 500

@app.route('/api/clear', methods=['POST'])
def clear_history():
    try:
        Message.query.delete()
        db.session.commit()
        return jsonify({'message': '对话历史已清空', 'status': 'success'})
    except Exception as e:
        logger.exception("Error clearing history")
        db.session.rollback()
        return jsonify({'error': '清空历史记录失败'}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=PORT, debug=True)
