"use client";
import {useUser} from "@clerk/nextjs"
import React from 'react'
import { Todo } from "../../../../generated/prisma/browser";
import { useDebounceValue } from "usehooks-ts";

const Dashboard = () => {
  const {user} = useUser()
  const [todos, setTodos] = React.useState<Todo[]>([])
  const [searchTerm, setSearchTerm] = React.useState("")
  const [page, setPage] = React.useState(1);
  const [loading, setLoading] = React.useState(false);
  const [totalPages, setTotalPages] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isSubscribed, setIsSubscribed] = React.useState(false)
  const [subscriptionEnds, setSubscriptionEnds] = React.useState<Date | null>(null)

  const [debouncedSearchTerm] = useDebounceValue(searchTerm, 500)

  const fetchTodos = async (page: number) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/todos?page=${page}&search=${debouncedSearchTerm}`)

      if(!response.ok) {
        throw new Error("Failed to fetch todos")
      }

      const data = await response.json()
      setTodos(data.todos)
      setTotalPages(data.totalPages)
      setCurrentPage(data.currentPage)
      setLoading(false)

    } catch (err) {
      setLoading(false)
      console.error("Error fetching todos", err)
    }
  }

  React.useEffect(() => {
    fetchTodos(page);
    fetchSubscriptionStatus()
  }, [])

  const fetchSubscriptionStatus = async () => {
    const response = await fetch("/api/subscription")

    if(!response.ok) {
      throw new Error("Failed to fetch subscription status")
    }

    const data = await response.json()
    setIsSubscribed(data.isSubscribed)
    setSubscriptionEnds(data.subscriptionEnds ? new Date(data.subscriptionEnds) : null)
  }

  const handleAddTodo = async (title: string) => {
    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ title })
      })

      if(!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to add todo")
      }

      await fetchTodos(currentPage)
    } catch (error) {
      console.error("Error adding todo", error)
    }
  }

  const handleUpdateTodo = async(id: string, completed: boolean) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ completed }) 
      })

      if(!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to update todo")
      }

      await fetchTodos(currentPage)
    } catch (error) {
      console.error("Error updating todo", error)
    }
  }

  const handleDeleteTodo = async (id: string) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "DELETE",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ id })
      })

      if(!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to delete todo")
      } 

      await fetchTodos(currentPage)
    } catch (error) {
      console.error("Error deleting todo", error)
    }
  }

  return (
    <div>Dashboard</div>
  )
}

export default Dashboard