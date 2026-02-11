import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ChatPage from './pages/ChatPage';
import AgentsPage from './pages/AgentsPage';
import ConversationsPage from './pages/ConversationsPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<ChatPage />} />
        <Route path="chat" element={<ChatPage />} />
        <Route path="chat/:conversationId" element={<ChatPage />} />
        <Route path="agents" element={<AgentsPage />} />
        <Route path="conversations" element={<ConversationsPage />} />
      </Route>
    </Routes>
  );
}

export default App;
