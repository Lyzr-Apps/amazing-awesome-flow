'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { MessageCircle, X, Send } from 'lucide-react'

interface Message {
  id: string
  type: 'user' | 'agent'
  content: string
  timestamp: Date
  metadata?: {
    sources_used?: string[]
    requires_human_handoff?: boolean
    suggested_followup?: string | null
  }
}

interface AgentResponse {
  success: boolean
  response?: {
    response: string
    status: string
    confidence: number
    metadata: {
      sources_used: string[]
      requires_human_handoff: boolean
      suggested_followup: string | null
    }
  }
  raw_response?: string
  agent_id?: string
  user_id?: string
  session_id?: string
}

export default function HomePage() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId] = useState(() => `session_${Date.now()}`)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Initialize with welcome message
  useEffect(() => {
    if (messages.length === 0 && isOpen) {
      setMessages([
        {
          id: `msg_${Date.now()}`,
          type: 'agent',
          content: 'Hello! Welcome to our support team. How can I help you today?',
          timestamp: new Date(),
          metadata: {
            sources_used: [],
            requires_human_handoff: false,
            suggested_followup: null
          }
        }
      ])
    }
  }, [isOpen, messages.length])

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
      }, 0)
    }
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!input.trim()) return

    // Add user message
    const userMessageId = `msg_${Date.now()}`
    const userMessage: Message = {
      id: userMessageId,
      type: 'user',
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      // Call the Customer Support Agent via API
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          agent_id: '6943f3d64f5531c6f3c74141',
          session_id: sessionId
        })
      })

      const data: AgentResponse = await response.json()

      // Extract response text with multiple fallbacks
      let agentResponseText = ''
      let metadata = {
        sources_used: [] as string[],
        requires_human_handoff: false,
        suggested_followup: null as string | null
      }

      if (data.success && data.response) {
        agentResponseText = data.response.response ?? data.raw_response ?? 'I apologize, but I was unable to process your request. Please try again.'
        metadata = data.response.metadata ?? metadata
      } else if (data.raw_response) {
        agentResponseText = data.raw_response
      } else {
        agentResponseText = 'I apologize, but I encountered an error. Please try again.'
      }

      // Add agent response
      const agentMessage: Message = {
        id: `msg_${Date.now() + 1}`,
        type: 'agent',
        content: agentResponseText,
        timestamp: new Date(),
        metadata
      }

      setMessages(prev => [...prev, agentMessage])
    } catch (error) {
      console.error('Error calling agent:', error)

      const errorMessage: Message = {
        id: `msg_${Date.now() + 2}`,
        type: 'agent',
        content: 'Sorry, I encountered a technical error. Please try again in a moment.',
        timestamp: new Date()
      }

      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(date)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      {/* Sample content area */}
      <div className="max-w-4xl mx-auto mb-12">
        <Card className="p-8 bg-white shadow-lg">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to Our Support</h1>
          <p className="text-gray-600 mb-4">
            We're here to help! Click the chat icon in the bottom right to get instant answers to your questions.
          </p>
          <div className="space-y-3 text-gray-700">
            <p className="font-semibold">Typical questions we can help with:</p>
            <ul className="list-disc list-inside space-y-2">
              <li>How to reset your password</li>
              <li>Billing and account information</li>
              <li>Product features and how to use them</li>
              <li>Troubleshooting common issues</li>
            </ul>
          </div>
        </Card>
      </div>

      {/* Chat Widget - Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center animate-bounce hover:animate-none group"
          aria-label="Open chat"
          title="Chat with us"
        >
          <MessageCircle className="w-6 h-6" />
          <div className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
            1
          </div>
          <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-sm px-3 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            Chat with us
          </div>
        </button>
      )}

      {/* Chat Widget - Expanded Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-lg shadow-2xl flex flex-col border border-gray-200 animate-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="bg-blue-600 text-white p-4 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm">Customer Support</p>
                <p className="text-xs text-blue-100">Online</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-white hover:bg-opacity-20 p-1 rounded transition-colors"
              aria-label="Close chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <ScrollArea className="flex-1 p-4 overflow-hidden">
            <div className="space-y-4">
              {messages.map(message => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs px-4 py-2 rounded-lg ${
                      message.type === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-gray-200 text-gray-900 rounded-bl-none'
                    }`}
                  >
                    <p className="text-sm break-words">{message.content}</p>
                    <p className={`text-xs mt-1 ${message.type === 'user' ? 'text-blue-100' : 'text-gray-600'}`}>
                      {formatTime(message.timestamp)}
                    </p>
                  </div>
                </div>
              ))}

              {/* Typing Indicator */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-200 text-gray-900 px-4 py-3 rounded-lg rounded-bl-none flex items-center gap-1">
                    <span className="w-2 h-2 bg-gray-600 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                    <span className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                  </div>
                </div>
              )}

              <div ref={scrollRef} />
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div className="border-t border-gray-200 p-4 bg-gray-50 rounded-b-lg">
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <Input
                type="text"
                placeholder="Type your message..."
                value={input}
                onChange={e => setInput(e.target.value)}
                disabled={isLoading}
                className="flex-1 text-sm"
                maxLength={500}
              />
              <Button
                type="submit"
                disabled={!input.trim() || isLoading}
                size="icon"
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </Button>
            </form>
            <p className="text-xs text-gray-500 mt-2">Press Enter or click Send</p>
          </div>
        </div>
      )}
    </div>
  )
}
