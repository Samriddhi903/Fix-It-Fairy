# Fix It Fairy - Adaptive DSA Learning Platform
## Project Report

### Overview
Fix It Fairy is an intelligent adaptive learning platform for Data Structures and Algorithms (DSA) coaching. The system uses cognitive modeling and AI to personalize the learning experience for each student.

### Technology Stack
- **Frontend**: React.js, TailwindCSS, Monaco Editor
- **Backend**: Node.js, Express.js, MongoDB
- **AI**: Ollama (local LLM), OpenAI API (optional)
- **Code Execution**: Dynamic sandbox with adaptive resource limits

### Key Features

#### 1. Cognitive Model
- Tracks user mastery scores (0-1 scale)
- Monitors struggle index and learning patterns
- Per-topic mastery tracking (arrays, trees, graphs, etc.)
- Risk assessment for code security

#### 2. Adaptive Sandbox
- Dynamically adjusts CPU, memory, and timeout limits
- Configures based on user's cognitive profile
- Security restrictions based on risk score
- Real-time resource monitoring

#### 3. AI-Powered Hints
- Context-aware hint generation using Ollama/OpenAI
- Progressive hint levels (1-5)
- Adapts to user's current struggle level
- Conversational AI tutor with chat interface

#### 4. Struggle Prediction
- ML-based prediction of learning difficulties
- Proactive intervention before struggle occurs
- Considers mastery gap, recent failures, and time patterns

#### 5. Telemetry & Analytics
- Real-time event tracking (code edits, runs, hints)
- Behavioral pattern analysis
- Learning trajectory visualization
- Session-based analytics

### Project Structure
```
├── backend/
│   ├── modules/          # Core adaptive learning modules
│   ├── models/           # MongoDB schemas
│   ├── routes/           # API endpoints
│   └── server.js         # Express server
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   └── hooks/        # Custom React hooks
│   └── public/
└── build/                # Production build
```

### Main Modules

1. **CognitiveModel.js** - User cognitive profile management
2. **PolicyEngine.js** - Sandbox configuration policies
3. **DynamicSandbox.js** - Code execution environment
4. **StrugglePredictor.js** - ML-based struggle prediction
5. **AIHintGenerator.js** - AI-powered hint generation
6. **TelemetryService.js** - Event tracking and analytics
7. **BehavioralAnalyzer.js** - Pattern detection
8. **ExplainabilityLayer.js** - Decision transparency

### API Endpoints
- `/api/adaptive/execute` - Execute code with adaptive sandbox
- `/api/adaptive/hint` - Get personalized hints
- `/api/adaptive/chat` - Conversational AI tutor
- `/api/adaptive/profile/:userId` - Cognitive profile data
- `/api/adaptive/telemetry` - Log learning events

### Key Innovations
- **Real-time cognitive profiling** - Updates based on every interaction
- **Predictive struggle detection** - Anticipates difficulties before they occur
- **Adaptive resource allocation** - Sandbox adjusts to user needs
- **Explainable AI decisions** - Transparent reasoning for adaptations

### Database Models
- **User** - User accounts and preferences
- **CodingProblem** - Problem definitions and test cases
- **CognitiveProfile** - Per-user learning state
- **TelemetryEvent** - Learning analytics events

### Current Status
- Core adaptive learning system implemented
- AI hint generation functional
- Real-time cognitive profiling active
- Dynamic sandbox configuration working
- Frontend UI with adaptive test page

### Future Enhancements
- Enhanced ML model training
- More sophisticated behavioral analysis
- Advanced visualization tools
- Multi-language support expansion
- Performance optimizations

---

*Generated: 2024*

