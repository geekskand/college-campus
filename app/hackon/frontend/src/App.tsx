import { ChatWidget } from './components/ChatWidget';

function App() {
  return (
    <div className="app">
      <h1>KiranaAI</h1>
      <p>Conversational commerce agent for quick-commerce platforms.</p>

      {/* Chat widget renders as a fixed overlay — does not obstruct page content */}
      <ChatWidget />
    </div>
  );
}

export default App;
