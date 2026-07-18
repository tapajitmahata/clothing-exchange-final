import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { HiOutlinePaperAirplane } from 'react-icons/hi';
import { swapApi, messageApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';
import { Spinner } from '../components/UI';

export default function Chat() {
  const { user } = useAuth();
  const { userId } = useParams();
  const navigate = useNavigate();
  const socketRef = useSocket(user?._id);

  const [contacts, setContacts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [otherTyping, setOtherTyping] = useState(false);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const bottomRef = useRef(null);

  // Build contact list from swap request history
  useEffect(() => {
    swapApi.getAll({}).then((res) => {
      const seen = new Map();
      res.data.swaps.forEach((swap) => {
        const other = swap.requester._id === user._id ? swap.recipient : swap.requester;
        if (other && !seen.has(other._id)) seen.set(other._id, other);
      });
      setContacts(Array.from(seen.values()));
      setLoadingContacts(false);
    });
  }, [user._id]);

  // Load history when active conversation changes
  useEffect(() => {
    if (!userId) return;
    setLoadingMessages(true);
    messageApi.getWith(userId).then((res) => {
      setMessages(res.data.messages);
      setLoadingMessages(false);
    });
  }, [userId]);

  // Socket listeners
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return undefined;

    const onReceive = (msg) => {
      if (msg.sender === userId || msg.recipient === userId) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    const onSent = (msg) => setMessages((prev) => [...prev, msg]);
    const onTyping = ({ from, isTyping }) => {
      if (from === userId) setOtherTyping(isTyping);
    };

    socket.on('receive_message', onReceive);
    socket.on('message_sent', onSent);
    socket.on('typing', onTyping);

    return () => {
      socket.off('receive_message', onReceive);
      socket.off('message_sent', onSent);
      socket.off('typing', onTyping);
    };
  }, [socketRef, userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!text.trim() || !userId) return;
    const socket = socketRef.current;
    if (socket) {
      socket.emit('send_message', { sender: user._id, recipient: userId, text });
    } else {
      messageApi.send({ recipient: userId, text }).then((res) => setMessages((p) => [...p, res.data.message]));
    }
    setText('');
  };

  const handleTyping = useCallback((value) => {
    setText(value);
    socketRef.current?.emit('typing', { recipient: userId, isTyping: value.length > 0 });
  }, [socketRef, userId]);

  const activeContact = contacts.find((c) => c._id === userId);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-3xl">Messages</h1>
      <div className="grid overflow-hidden rounded-2xl border border-ink/10 bg-white md:grid-cols-[280px_1fr]" style={{ minHeight: '65vh' }}>
        {/* Contacts */}
        <aside className="border-r border-ink/10">
          {loadingContacts ? (
            <div className="flex justify-center p-8"><Spinner /></div>
          ) : contacts.length === 0 ? (
            <p className="p-6 text-sm text-ink/50">No conversations yet. Send a swap request to start chatting.</p>
          ) : (
            contacts.map((c) => (
              <button
                key={c._id}
                onClick={() => navigate(`/chat/${c._id}`)}
                className={`flex w-full items-center gap-3 border-b border-ink/5 px-4 py-3 text-left hover:bg-linen ${userId === c._id ? 'bg-linen' : ''}`}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-fern/15 font-display text-fern-dark">
                  {c.name?.[0]}
                </div>
                <span className="text-sm font-medium text-ink">{c.name}</span>
              </button>
            ))
          )}
        </aside>

        {/* Conversation */}
        <div className="flex flex-col">
          {!userId ? (
            <div className="flex flex-1 items-center justify-center text-sm text-ink/40">
              Select a conversation to start chatting
            </div>
          ) : (
            <>
              <div className="border-b border-ink/10 px-5 py-3">
                <p className="font-semibold text-ink">{activeContact?.name || 'Conversation'}</p>
                {otherTyping && <p className="text-xs text-fern-dark">typing…</p>}
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-5">
                {loadingMessages ? (
                  <div className="flex justify-center py-8"><Spinner /></div>
                ) : (
                  messages.map((m) => {
                    const mine = m.sender === user._id || m.sender?._id === user._id;
                    return (
                      <div key={m._id || Math.random()} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs rounded-2xl px-4 py-2 text-sm ${mine ? 'bg-moss text-linen' : 'bg-linen text-ink'}`}>
                          {m.text}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={sendMessage} className="flex gap-2 border-t border-ink/10 p-3">
                <input
                  className="input-field flex-1"
                  value={text}
                  onChange={(e) => handleTyping(e.target.value)}
                  placeholder="Type a message…"
                />
                <button type="submit" className="btn-primary !px-4">
                  <HiOutlinePaperAirplane className="h-4 w-4 rotate-90" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
