import tkinter as tk

def create_basic_gui():
    # Create the main window
    root = tk.Tk()
    
    # Set the window title
    root.title("Hello, Tkinter!")
    
    # Set window size and position (width x height + x_position + y_position)
    root.geometry("300x150+300+200")
    
    # Create a label widget
    welcome_label = tk.Label(
        root,
        text="Welcome to Tkinter",
        font=("Arial", 14),
        pady=20  # Add some padding
    )
    
    # Add the label to the window
    welcome_label.pack()
    
    # Create a button that closes the window when clicked
    close_button = tk.Button(
        root,
        text="Close Window",
        command=root.destroy,  # This function closes the window
        bg="#f0f0f0",
        padx=10,
        pady=5
    )
    
    # Add the button to the window
    close_button.pack()
    
    def handle_click():
        print("Button was clicked!")
    
    button2 = tk.Button(root, text="Click Me", command=handle_click)
    button2.pack()
    def on_click(event):
        print(f"Clicked at position: ({event.x}, {event.y})")
    
    label = tk.Label(root, text="Click me anywhere")
    label.bind("<Enter>", on_click)  
    label.pack()

    # Start the main event loop
    root.mainloop()

# Run the application
if __name__ == "__main__":
    create_basic_gui()
