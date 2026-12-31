using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TodoApi.Data;
using TodoApi.Models;

namespace TodoApi.Controllers;

[ApiController]
[Route("todos")]
public class TodosController : ControllerBase
{
    private readonly TodoDbContext _context;

    public TodosController(TodoDbContext context)
    {
        _context = context;
    }

    // GET: /todos
    [HttpGet]
    public async Task<ActionResult<IEnumerable<TodoItem>>> GetTodos()
    {
        var todos = await _context.Todos
            .AsNoTracking()
            .OrderByDescending(t => t.Id)
            .ToListAsync();

        return Ok(todos);
    }

    // GET: /todos/{id}
    [HttpGet("{id:int}")]
    public async Task<ActionResult<TodoItem>> GetTodo(int id)
    {
        var todo = await _context.Todos.FindAsync(id);
        if (todo == null)
        {
            return NotFound(new { message = $"Todo with ID {id} was not found." });
        }

        return Ok(todo);
    }

    // POST: /todos
    [HttpPost]
    public async Task<ActionResult<TodoItem>> CreateTodo([FromBody] TodoItem todo)
    {
        if (string.IsNullOrWhiteSpace(todo.Title))
        {
            return BadRequest(new { message = "Title is required." });
        }

        var newTodo = new TodoItem
        {
            Title = todo.Title.Trim(),
            Completed = todo.Completed,
            UserId = todo.UserId > 0 ? todo.UserId : 1
        };

        _context.Todos.Add(newTodo);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetTodo), new { id = newTodo.Id }, newTodo);
    }

    // PUT: /todos/{id}
    [HttpPut("{id:int}")]
    public async Task<ActionResult<TodoItem>> UpdateTodo(int id, [FromBody] TodoItem updatedTodo)
    {
        if (string.IsNullOrWhiteSpace(updatedTodo.Title))
        {
            return BadRequest(new { message = "Title is required." });
        }

        var existingTodo = await _context.Todos.FindAsync(id);
        if (existingTodo == null)
        {
            return NotFound(new { message = $"Todo with ID {id} was not found." });
        }

        existingTodo.Title = updatedTodo.Title.Trim();
        existingTodo.Completed = updatedTodo.Completed;
        existingTodo.UserId = updatedTodo.UserId > 0 ? updatedTodo.UserId : existingTodo.UserId;

        await _context.SaveChangesAsync();

        return Ok(existingTodo);
    }

    // DELETE: /todos/{id}
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteTodo(int id)
    {
        var todo = await _context.Todos.FindAsync(id);
        if (todo == null)
        {
            return NotFound(new { message = $"Todo with ID {id} was not found." });
        }

        _context.Todos.Remove(todo);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
