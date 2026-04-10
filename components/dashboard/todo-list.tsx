"use client"

import React from "react"

import { useState, useEffect, useRef } from "react"
import { Plus, Trash2, Edit2, Check, X, GripVertical } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"

import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

interface Todo {
  id: string
  text: string
  completed: boolean
  createdAt: number
  priority: "high" | "medium" | "low"
}

const priorityColors = {
  high: "border-l-red-500",
  medium: "border-l-amber-500",
  low: "border-l-emerald-500",
}

export function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [inputValue, setInputValue] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const savedTodos = localStorage.getItem("dashboard-todos")
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("dashboard-todos", JSON.stringify(todos))
  }, [todos])

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px"
    }
  }, [editText])

  const addTodo = () => {
    if (inputValue.trim()) {
      // Parse priority from input: !!! = high, !! = medium, ! = low
      let priority: "high" | "medium" | "low" = "low"
      let text = inputValue.trim()
      
      if (text.startsWith("!!!")) {
        priority = "high"
        text = text.slice(3).trim()
      } else if (text.startsWith("!!")) {
        priority = "medium"
        text = text.slice(2).trim()
      } else if (text.startsWith("!")) {
        priority = "low"
        text = text.slice(1).trim()
      }

      const newTodo: Todo = {
        id: Date.now().toString(),
        text: text || inputValue.trim(),
        completed: false,
        createdAt: Date.now(),
        priority,
      }
      setTodos([newTodo, ...todos])
      setInputValue("")
    }
  }

  const toggleTodo = (id: string) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    )
  }

  const deleteTodo = (id: string) => {
    setTodos(todos.filter((todo) => todo.id !== id))
  }

  const clearCompleted = () => {
    setTodos(todos.filter((todo) => !todo.completed))
  }

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id)
    setEditText(todo.text)
  }

  const saveEdit = () => {
    if (editingId && editText.trim()) {
      setTodos(
        todos.map((todo) =>
          todo.id === editingId ? { ...todo, text: editText.trim() } : todo
        )
      )
    }
    setEditingId(null)
    setEditText("")
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditText("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      addTodo()
    }
  }

  const cyclePriority = (id: string) => {
    setTodos(
      todos.map((todo) => {
        if (todo.id === id) {
          const priorities: Array<"high" | "medium" | "low"> = ["low", "medium", "high"]
          const currentIndex = priorities.indexOf(todo.priority)
          const nextPriority = priorities[(currentIndex + 1) % 3]
          return { ...todo, priority: nextPriority }
        }
        return todo
      })
    )
  }

  // Sort: incomplete first (by priority), then completed
  const sortedTodos = [...todos].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1
    const priorityOrder = { high: 0, medium: 1, low: 2 }
    return priorityOrder[a.priority] - priorityOrder[b.priority]
  })

  return (
    <div className="flex flex-col h-full">
      <div className="flex gap-2 mb-3">
        <Input
          placeholder="添加待办 (!高 !!中 !!!紧急)"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className="bg-background/50 text-sm"
        />
        <Button size="icon" onClick={addTodo} variant="secondary">
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 -mx-1 px-1 overflow-y-auto scrollbar-thin" style={{ scrollbarGutter: "stable" }}>
        <div className="space-y-1.5 pr-1">
          {sortedTodos.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              暂无待办事项
            </p>
          ) : (
            sortedTodos.map((todo) => (
              <div
                key={todo.id}
                className={cn(
                  "flex items-start gap-2 p-2.5 rounded-lg bg-background/30 hover:bg-background/50 transition-colors group border-l-2",
                  priorityColors[todo.priority],
                  todo.completed && "opacity-60"
                )}
              >
                <button
                  onClick={() => cyclePriority(todo.id)}
                  className="mt-1 flex-shrink-0 cursor-pointer"
                  title="点击切换优先级"
                >
                  <GripVertical className={cn(
                    "w-3 h-3",
                    todo.priority === "high" && "text-red-500",
                    todo.priority === "medium" && "text-amber-500",
                    todo.priority === "low" && "text-emerald-500"
                  )} />
                </button>
                <Checkbox
                  checked={todo.completed}
                  onCheckedChange={() => toggleTodo(todo.id)}
                  className="mt-1 flex-shrink-0"
                />
                
                {editingId === todo.id ? (
                  <div className="flex-1 flex flex-col gap-1">
                    <Textarea
                      ref={textareaRef}
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="min-h-[60px] text-sm resize-none bg-background/50"
                      autoFocus
                    />
                    <div className="flex gap-1 justify-end">
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={saveEdit}>
                        <Check className="w-3 h-3 text-emerald-500" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={cancelEdit}>
                        <X className="w-3 h-3 text-red-500" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <span
                      className={cn(
                        "flex-1 text-sm break-words whitespace-pre-wrap leading-relaxed cursor-pointer",
                        todo.completed
                          ? "line-through text-muted-foreground"
                          : "text-foreground"
                      )}
                      onClick={() => startEdit(todo)}
                    >
                      {todo.text}
                    </span>
                    <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => startEdit(todo)}
                      >
                        <Edit2 className="w-3 h-3 text-muted-foreground" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => deleteTodo(todo.id)}
                      >
                        <Trash2 className="w-3 h-3 text-muted-foreground hover:text-destructive" />
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
      
      {todos.length > 0 && (
        <div className="mt-2 pt-2 border-t border-border/30 text-xs text-muted-foreground flex justify-between items-center">
          <span>{todos.filter(t => !t.completed).length} 项待完成</span>
          <div className="flex items-center gap-2">
            <span>{todos.filter(t => t.completed).length} 项已完成</span>
            {todos.some(t => t.completed) && (
              <Button
                variant="ghost"
                size="sm"
                className="h-5 px-2 text-xs text-red-500 hover:text-red-600 hover:bg-red-500/10"
                onClick={clearCompleted}
              >
                <Trash2 className="w-3 h-3 mr-1" />
                清除已完成
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
