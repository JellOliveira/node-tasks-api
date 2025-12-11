import { randomUUID } from 'node:crypto'

export class Database {
    #tasks = []

    createTask({ title, description }) {
        const now = new Date()

        const task = {
            id: randomUUID(),
            title,
            description,
            completed_at: null,
            created_at: now,
            updated_at: now,
        }

        this.#tasks.push(task)

        return task
    }

    listTasks({ title, description }) {
        let tasks = this.#tasks

        if ( title ) {
            tasks = this.#tasks.filter(task =>
                task.title.toLowerCase().includes(title.toLowerCase())
            )
        }

        return tasks
    }

    findTaskById(id) {
        return this.#tasks.find(task => task.id === id)
    }

    updateTask(id, { title, description }) {
        const task = this.findTaskById(id)

        if (!task) return null

        if(title) task.title
        if(description) task.description = description
        task.updated_at = new Date()

        return task
    }

    deleteTask(id) {
        const index = this.#tasks.findIndex(task => task.id === id)
        if (index === -1) return false

        this.#tasks.splice(index, 1)
        return true
    }
    
    toggleComplete(id) {
        const task = this.findTaskById(id)
        if (!task) return null

        if (task.completed_at) {
            task.completed_at = null
        } else {
            task.completed_at = new Date()
        }
        
        task.updated_at = new Date()
        return task
    }
}
        