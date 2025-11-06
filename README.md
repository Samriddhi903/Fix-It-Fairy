# Fix It Fairy 🧚‍♀️

An intelligent adaptive learning platform for Data Structures and Algorithms (DSA) coaching with real-time cognitive profiling and AI-powered personalized tutoring.

## 🚀 Features

### Core Capabilities
- **Adaptive Learning System** - Real-time cognitive profiling that adjusts to each student's learning pace
- **AI-Powered Hints** - Context-aware hint generation using Ollama/OpenAI
- **Dynamic Sandbox** - Adaptive code execution environment with personalized resource limits
- **Struggle Prediction** - ML-based prediction of learning difficulties before they occur
- **Behavioral Analytics** - Comprehensive telemetry tracking and pattern analysis
- **Explainable AI** - Transparent decision-making with full explainability layer

### Key Innovations
- **Cognitive Model** - Tracks mastery scores, struggle index, and learning patterns
- **Policy Engine** - Maps cognitive profiles to dynamic sandbox configurations
- **Proactive Intervention** - Anticipates difficulties and provides support before struggle occurs
- **Real-time Adaptation** - Updates learning state based on every interaction

## 🛠️ Technology Stack

- **Frontend**: React.js, TailwindCSS, Monaco Editor
- **Backend**: Node.js, Express.js, MongoDB
- **AI**: Ollama (local LLM), OpenAI API (optional)
- **Code Execution**: Dynamic sandbox with adaptive resource limits

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- Ollama (optional, for local AI hints)

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/Samriddhi903/Fix-It-Fairy.git
cd Fix-It-Fairy
```

2. **Install dependencies**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

3. **Configure environment variables**

Create `.env` file in `backend/`:
```env
MONGODB_URI=mongodb://localhost:27017/fixitfairy
PORT=5000
OPENAI_API_KEY=your_openai_key_here  # Optional
OLLAMA_MODEL=phi3  # Optional, for local AI
```

Create `.env` file in `frontend/`:
```env
REACT_APP_API_URL=http://localhost:5000
```

4. **Start the application**
```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm start
```

The application will be available at `http://localhost:3000`

## 📁 Project Structure

## 🔌 API Endpoints

### Adaptive Learning
- `POST /api/adaptive/execute` - Execute code with adaptive sandbox
- `POST /api/adaptive/hint` - Get personalized hints
- `POST /api/adaptive/chat` - Conversational AI tutor
- `GET /api/adaptive/profile/:userId` - Get cognitive profile
- `POST /api/adaptive/telemetry` - Log learning events

### Authentication & Problems
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/coding-problems` - Get coding problems
- `POST /api/execute` - Execute code

## 🧠 How It Works

1. **Cognitive Profiling**: System tracks user's mastery, struggle index, and learning patterns
2. **Struggle Prediction**: ML model predicts likelihood of difficulty before problem attempt
3. **Adaptive Sandbox**: Resource limits (CPU, memory, timeout) adjust based on cognitive profile
4. **AI Hints**: Context-aware hints adapt to user's current state and code
5. **Real-time Updates**: Cognitive profile updates after every interaction

## 🎯 Key Modules

- **CognitiveModel** - Maintains per-user cognitive state vectors
- **PolicyEngine** - Generates adaptive sandbox configurations
- **DynamicSandbox** - Executes code with adaptive resource limits
- **StrugglePredictor** - Predicts learning difficulties using ML
- **AIHintGenerator** - Generates personalized hints using AI
- **TelemetryService** - Tracks and analyzes learning events
- **BehavioralAnalyzer** - Detects patterns and recommends interventions

## 📊 Database Models

- **User** - User accounts and preferences
- **CodingProblem** - Problem definitions and test cases
- **CognitiveProfile** - Per-user learning state
- **TelemetryEvent** - Learning analytics events

## 🚧 Development

### Running in Development Mode
```bash
# Backend with auto-reload
cd backend
npm run dev

# Frontend
cd frontend
npm start
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Contact

For questions or support, please open an issue on GitHub.

---
