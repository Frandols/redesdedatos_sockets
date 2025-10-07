import socket
import threading
import tkinter as tk
from tkinter import scrolledtext, messagebox

# -----------------------------------------------------
# Ventana de conexión
# -----------------------------------------------------
def connect():
    global client, HOST, PORT, USERNAME

    HOST = host_entry.get().strip()
    PORT = port_entry.get().strip()
    USERNAME = username_entry.get().strip()

    if not HOST or not PORT.isdigit() or not USERNAME:
        messagebox.showwarning("Error", "Ingrese host, puerto y nombre de usuario válidos.")
        return

    PORT = int(PORT)
    client = socket.socket(socket.AF_INET, socket.SOCK_STREAM)

    try:
        client.connect((HOST, PORT))
        # Enviar nombre al servidor
        client.sendall(f"{USERNAME}".encode("utf-8"))
        messagebox.showinfo("Conectado", f"Conexión exitosa a {HOST}:{PORT} como {USERNAME}")
        connect_window.destroy()
        open_chat_window()
    except Exception as e:
        messagebox.showerror("Error de conexión", f"No se pudo conectar:\n{e}")

# -----------------------------------------------------
# Ventana del chat
# -----------------------------------------------------
def open_chat_window():
    global chat_box, message_entry, window

    window = tk.Tk()
    window.title(f"Chat TCP - {USERNAME}")
    window.geometry("400x500")

    chat_box = scrolledtext.ScrolledText(window, state=tk.DISABLED, wrap=tk.WORD)
    chat_box.pack(padx=10, pady=10, fill=tk.BOTH, expand=True)

    message_entry = tk.Entry(window)
    message_entry.pack(padx=10, pady=5, fill=tk.X)
    message_entry.bind("<Return>", lambda event: send_message())

    send_button = tk.Button(window, text="Enviar", command=send_message)
    send_button.pack(pady=5)

    # Iniciar hilo receptor
    threading.Thread(target=receive_messages, daemon=True).start()

    window.protocol("WM_DELETE_WINDOW", quit_chat)
    window.mainloop()
    client.close()

# -----------------------------------------------------
# Comunicación con el servidor
# -----------------------------------------------------
def receive_messages():
    while True:
        try:
            message = client.recv(1024).decode('utf-8')
            if not message:
                break

            # Ignorar mensajes del servidor sobre este usuario
            if message.startswith(USERNAME) and ("se conectó" in message or "se desconectó" in message):
                continue

            chat_box.config(state=tk.NORMAL)
            chat_box.insert(tk.END, message + '\n')
            chat_box.config(state=tk.DISABLED)
            chat_box.see(tk.END)
        except:
            break

def send_message():
    message = message_entry.get().strip()
    if not message:
        return

    if message.lower() == "/quitar":
        quit_chat()
        return

    try:
        client.sendall(message.encode('utf-8'))
        chat_box.config(state=tk.NORMAL)
        chat_box.insert(tk.END, f"Tú: {message}\n")
        chat_box.config(state=tk.DISABLED)
        chat_box.see(tk.END)
        message_entry.delete(0, tk.END)
    except:
        messagebox.showerror("Error", "No se pudo enviar el mensaje")

def quit_chat():
    try:
        client.sendall("/quitar".encode("utf-8"))
        client.close()
    except:
        pass
    if window:
        window.destroy()

# -----------------------------------------------------
# Interfaz inicial (login de conexión)
# -----------------------------------------------------
connect_window = tk.Tk()
connect_window.title("Conectar al servidor TCP")
connect_window.geometry("300x250")

tk.Label(connect_window, text="Host:").pack(pady=5)
host_entry = tk.Entry(connect_window)
host_entry.pack(pady=5)
host_entry.insert(0, "127.0.0.1")

tk.Label(connect_window, text="Puerto:").pack(pady=5)
port_entry = tk.Entry(connect_window)
port_entry.pack(pady=5)
port_entry.insert(0, "4000")

tk.Label(connect_window, text="Nombre de usuario:").pack(pady=5)
username_entry = tk.Entry(connect_window)
username_entry.pack(pady=5)

connect_button = tk.Button(connect_window, text="Conectar", command=connect)
connect_button.pack(pady=15)

connect_window.mainloop()
