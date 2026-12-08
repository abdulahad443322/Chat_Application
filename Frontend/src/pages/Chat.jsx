
import { useEffect, useRef, useState } from 'react'

function Chat() {
    const user = JSON.parse(sessionStorage.getItem("user"))
    const token = sessionStorage.getItem("access_token")
    const currentUserId = user?.id ?? user?.user_id

    const [channels, setChannels] = useState([])
    const [members, setMembers] = useState([])
    const [selectedChannel, setSelectedChannel] = useState(null)
    const [messages, setMessages] = useState([])
    const [newMessage, setNewMessage] = useState("")
    const [users, setUsers] = useState([])
    const [selectedUser, setSelectedUser] = useState(null)
    const [invitations, setInvitations] = useState([])
    const [inviteUser, setInviteUser] = useState("")
    const [newChannelName, setNewChannelName] = useState("")
    const [userSearch, setUserSearch] = useState("")
    const [contacts, setContacts] = useState([])
    const [unreadUsers, setUnreadUsers] = useState({})
    const [unreadChannels, setUnreadChannels] = useState({})

    const messagesEndRef = useRef(null)

    function getUserId(item) {
        return item?.id ?? item?.user_id
    }

    function formatTime(date) {
        if (!date) return ""

        return new Date(date).toLocaleString([], {
            dateStyle: "medium",
            timeStyle: "short"
        })
    }

    const filteredUsers = users.filter((item) =>
        item.username?.toLowerCase().includes(userSearch.trim().toLowerCase()) &&
        Number(getUserId(item)) !== Number(currentUserId)
    )

    function hasUnread(userId) {
        return !!unreadUsers[userId]
    }

    function hasUnreadChannel(channelId) {
        return !!unreadChannels[channelId]
    }

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        })
    }, [messages])

    // Fetch channels
    useEffect(() => {
        async function fetchChannels() {
            try {
                const response = await fetch("http://127.0.0.1:8000/channels", {
                    headers: { Authorization: `Bearer ${token}` }
                })

                const data = await response.json()

                if (response.ok) setChannels(data)
            } catch (error) {
                console.log("Error fetching channels:", error)
            }
        }

        fetchChannels()
    }, [])

    // Fetch users
    useEffect(() => {
        async function fetchUsers() {
            try {
                const response = await fetch("http://127.0.0.1:8000/users", {
                    headers: { Authorization: `Bearer ${token}` }
                })

                const data = await response.json()

                if (response.ok) setUsers(data)
            } catch (error) {
                console.log("Error fetching users:", error)
            }
        }

        fetchUsers()
    }, [])

    // Fetch invitations
    useEffect(() => {
        async function fetchInvitations() {
            try {
                const response = await fetch("http://127.0.0.1:8000/invitations", {
                    headers: { Authorization: `Bearer ${token}` }
                })

                const data = await response.json()

                if (response.ok) setInvitations(data)
            } catch (error) {
                console.log("Error fetching invitations:", error)
            }
        }

        fetchInvitations()

        const interval = setInterval(fetchInvitations, 2000)

        return () => clearInterval(interval)
    }, [])

    // Check unread direct messages
    async function fetchUnreadStatus(contactList) {
        try {
            const unreadStatus = {}

            await Promise.all(
                contactList.map(async (contact) => {
                    const contactId = getUserId(contact)

                    if (Number(selectedUser) === Number(contactId)) {
                        unreadStatus[contactId] = false
                        return
                    }

                    const response = await fetch(
                        `http://127.0.0.1:8000/messages/direct/${contactId}/unread`,
                        {
                            headers: { Authorization: `Bearer ${token}` }
                        }
                    )

                    if (response.ok) {
                        const data = await response.json()
                        unreadStatus[contactId] = data.unread
                    }
                })
            )

            setUnreadUsers(unreadStatus)
        } catch (error) {
            console.log("Error checking unread messages:", error)
        }
    }

    // Check unread channel messages
    async function fetchUnreadChannelStatus(channelList) {
        try {
            const unreadStatus = {}

            await Promise.all(
                channelList.map(async (channel) => {
                    const channelId = channel.id

                    if (Number(selectedChannel) === Number(channelId)) {
                        unreadStatus[channelId] = false
                        return
                    }

                    const response = await fetch(
                        `http://127.0.0.1:8000/messages/channel/${channelId}/unread`,
                        {
                            headers: { Authorization: `Bearer ${token}` }
                        }
                    )

                    if (response.ok) {
                        const data = await response.json()
                        unreadStatus[channelId] = data.unread
                    }
                })
            )

            setUnreadChannels(unreadStatus)
        } catch (error) {
            console.log("Error checking unread channel messages:", error)
        }
    }

    // Fetch direct contacts
    async function fetchContacts() {
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/messages/contacts",
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            )

            const data = await response.json()

            if (response.ok) {
                setContacts(data)
                fetchUnreadStatus(data)
            }
        } catch (error) {
            console.log("Error fetching contacts:", error)
        }
    }

    // Refresh contacts
    useEffect(() => {
        fetchContacts()

        const interval = setInterval(fetchContacts, 2000)

        return () => clearInterval(interval)
    }, [selectedUser])

    // Refresh channel unread status
    useEffect(() => {
        if (channels.length === 0) return

        fetchUnreadChannelStatus(channels)

        const interval = setInterval(() => {
            fetchUnreadChannelStatus(channels)
        }, 2000)

        return () => clearInterval(interval)
    }, [channels, selectedChannel])

    // Create channel
    async function createChannel(e) {
        e.preventDefault()

        if (!newChannelName.trim()) return

        try {
            const response = await fetch("http://127.0.0.1:8000/channels", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    channel_name: newChannelName.trim()
                })
            })

            const data = await response.json()

            if (response.ok) {
                setChannels((previous) => [...previous, data])
                setNewChannelName("")
                alert("Channel created successfully")
            } else {
                alert(data.detail || "Failed to create channel")
            }
        } catch (error) {
            console.log("Error creating channel:", error)
            alert("Unable to create channel")
        }
    }

    // Fetch channel members
    async function fetchMembers(channelId) {
        try {
            const response = await fetch(
                `http://127.0.0.1:8000/channels/${channelId}/members`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            )

            const data = await response.json()

            if (response.ok) setMembers(data)
        } catch (error) {
            console.log("Error fetching members:", error)
        }
    }

    // Fetch channel messages
    async function fetchMessages(channelId, markAsRead = false) {
        if (!channelId) return

        try {
            const response = await fetch(
                `http://127.0.0.1:8000/messages/channel/${channelId}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            )

            const data = await response.json()

            if (response.ok) {
                setMessages(data)

                if (markAsRead) {
                    await fetch(
                        `http://127.0.0.1:8000/messages/channel/${channelId}/read`,
                        {
                            method: "POST",
                            headers: { Authorization: `Bearer ${token}` }
                        }
                    )

                    setUnreadChannels((previous) => ({
                        ...previous,
                        [channelId]: false
                    }))
                }
            } else {
                console.log("Error fetching channel messages:", data)
            }
        } catch (error) {
            console.log("Error fetching messages:", error)
        }
    }

    // Fetch direct messages
    async function fetchDirectMessages(userId) {
        if (!userId) return

        try {
            const response = await fetch(
                `http://127.0.0.1:8000/messages/direct/${userId}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            )

            const data = await response.json()

            if (response.ok) {
                setMessages(data)

                await fetch(
                    `http://127.0.0.1:8000/messages/direct/${userId}/read`,
                    {
                        method: "POST",
                        headers: { Authorization: `Bearer ${token}` }
                    }
                )

                setUnreadUsers((previous) => ({
                    ...previous,
                    [userId]: false
                }))
            } else {
                console.log("Error fetching direct messages:", data)
            }
        } catch (error) {
            console.log("Error fetching direct messages:", error)
        }
    }

    // Automatically refresh messages
    useEffect(() => {
        if (!selectedChannel && !selectedUser) return

        const interval = setInterval(() => {
            if (selectedChannel) {
                fetchMessages(selectedChannel, true)
            } else if (selectedUser) {
                fetchDirectMessages(selectedUser)
            }
        }, 2000)

        return () => clearInterval(interval)
    }, [selectedChannel, selectedUser])

    // Send channel message
    async function sendMessage(e) {
        e.preventDefault()

        if (!newMessage.trim() || !selectedChannel) return

        try {
            const response = await fetch("http://127.0.0.1:8000/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    message: newMessage,
                    channel_id: selectedChannel
                })
            })

            const data = await response.json()

            if (response.ok) {
                setNewMessage("")
                fetchMessages(selectedChannel, true)
            } else {
                alert(data.detail || "Error sending message")
            }
        } catch (error) {
            console.log("Error sending message:", error)
        }
    }

    // Send direct message
    async function sendDirectMessage(e) {
        e.preventDefault()

        if (!newMessage.trim() || !selectedUser) return

        try {
            const response = await fetch("http://127.0.0.1:8000/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    message: newMessage,
                    receiver_id: selectedUser
                })
            })

            const data = await response.json()

            if (response.ok) {
                setNewMessage("")
                fetchDirectMessages(selectedUser)
                fetchContacts()
            } else {
                alert(data.detail || "Error sending message")
            }
        } catch (error) {
            console.log("Error sending direct message:", error)
        }
    }

    // Accept invitation
    async function acceptInvitation(invitationId) {
        try {
            const response = await fetch(
                `http://127.0.0.1:8000/invitations/${invitationId}/accept`,
                {
                    method: "POST",
                    headers: { Authorization: `Bearer ${token}` }
                }
            )

            const data = await response.json()

            if (response.ok) {
                setInvitations((previous) =>
                    previous.filter((item) => item.id !== invitationId)
                )

                const channelResponse = await fetch(
                    "http://127.0.0.1:8000/channels",
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                )

                const channelData = await channelResponse.json()

                if (channelResponse.ok) setChannels(channelData)
            } else {
                alert(data.detail || "Unable to accept invitation")
            }
        } catch (error) {
            console.log("Error accepting invitation:", error)
        }
    }

    // Reject invitation
    async function rejectInvitation(invitationId) {
        try {
            const response = await fetch(
                `http://127.0.0.1:8000/invitations/${invitationId}/reject`,
                {
                    method: "POST",
                    headers: { Authorization: `Bearer ${token}` }
                }
            )

            const data = await response.json()

            if (response.ok) {
                setInvitations((previous) =>
                    previous.filter((item) => item.id !== invitationId)
                )
            } else {
                alert(data.detail || "Unable to reject invitation")
            }
        } catch (error) {
            console.log("Error rejecting invitation:", error)
        }
    }

    // Send channel invitation
    async function sendInvitation(channelId) {
        try {
            const response = await fetch(
                `http://127.0.0.1:8000/channels/${channelId}/invite`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        invited_user_id: Number(inviteUser)
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                alert(data.detail || "Invitation failed")
                return
            }

            setInviteUser("")
            alert("Invitation sent")
        } catch (error) {
            console.log("Error sending invitation:", error)
        }
    }

    // Delete individual message for current user
    async function deleteMessageForMe(messageId) {
        if (!window.confirm("Delete this message for you?")) return

        try {
            const response = await fetch(
                `http://127.0.0.1:8000/messages/${messageId}/me`,
                {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${token}` }
                }
            )

            const data = await response.json()

            if (response.ok) {
                setMessages((previous) =>
                    previous.filter((message) => message.id !== messageId)
                )
            } else {
                alert(data.detail || "Unable to delete message")
            }
        } catch (error) {
            console.log("Error deleting message:", error)
            alert("Unable to delete message")
        }
    }

    // Delete individual message for everyone
    async function deleteMessageForEveryone(messageId) {
        if (!window.confirm("Delete this message for everyone?")) return

        try {
            const response = await fetch(
                `http://127.0.0.1:8000/messages/${messageId}/everyone`,
                {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${token}` }
                }
            )

            const data = await response.json()

            if (response.ok) {
                setMessages((previous) =>
                    previous.filter((message) => message.id !== messageId)
                )
            } else {
                alert(data.detail || "Unable to delete message")
            }
        } catch (error) {
            console.log("Error deleting message:", error)
            alert("Unable to delete message")
        }
    }

    // Clear direct chat messages for current user
    async function clearDirectChat() {
        if (!window.confirm("Clear all messages in this conversation for you?")) return

        try {
            const response = await fetch(
                `http://127.0.0.1:8000/messages/direct/${selectedUser}/clear`,
                {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${token}` }
                }
            )

            const data = await response.json()

            if (response.ok) {
                setMessages([])
                alert("Conversation cleared")
            } else {
                alert(data.detail || "Unable to clear conversation")
            }
        } catch (error) {
            console.log("Error clearing conversation:", error)
            alert("Unable to clear conversation")
        }
    }

    // Delete direct chat for current user
    async function deleteDirectChat() {
        if (!window.confirm("Delete this conversation from your chat list?")) return

        try {
            const response = await fetch(
                `http://127.0.0.1:8000/messages/direct/${selectedUser}`,
                {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${token}` }
                }
            )

            const data = await response.json()

            if (response.ok) {
                setSelectedUser(null)
                setMessages([])
                setContacts((previous) =>
                    previous.filter((item) => Number(getUserId(item)) !== Number(selectedUser))
                )
                alert("Conversation deleted from your chat list")
            } else {
                alert(data.detail || "Unable to delete conversation")
            }
        } catch (error) {
            console.log("Error deleting conversation:", error)
            alert("Unable to delete conversation")
        }
    }

    // Clear channel messages for current user
    async function clearChannelMessages() {
        if (!window.confirm("Clear all channel messages for you?")) return

        try {
            const response = await fetch(
                `http://127.0.0.1:8000/messages/channel/${selectedChannel}/clear`,
                {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${token}` }
                }
            )

            const data = await response.json()

            if (response.ok) {
                setMessages([])
                alert("Channel messages cleared")
            } else {
                alert(data.detail || "Unable to clear channel messages")
            }
        } catch (error) {
            console.log("Error clearing channel messages:", error)
            alert("Unable to clear channel messages")
        }
    }

    // Permanently delete channel
    async function deleteChannel() {
        if (!window.confirm("Permanently delete this channel and all its messages for everyone?")) return

        try {
            const response = await fetch(
                `http://127.0.0.1:8000/channels/${selectedChannel}`,
                {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${token}` }
                }
            )

            const data = await response.json()

            if (response.ok) {
                setChannels((previous) =>
                    previous.filter((channel) => channel.id !== selectedChannel)
                )
                setSelectedChannel(null)
                setMessages([])
                setMembers([])
                alert("Channel deleted successfully")
            } else {
                alert(data.detail || "Unable to delete channel")
            }
        } catch (error) {
            console.log("Error deleting channel:", error)
            alert("Unable to delete channel")
        }
    }

    // Select direct conversation
    function selectDirectChat(item) {
        const userId = getUserId(item)

        if (!userId) {
            console.log("User ID missing:", item)
            return
        }

        setSelectedUser(userId)
        setSelectedChannel(null)
        setNewMessage("")
        setMessages([])
        setMembers([])
        setUnreadUsers((previous) => ({
            ...previous,
            [userId]: false
        }))

        fetchDirectMessages(userId)
    }

    // Select channel conversation
    function selectChannel(channelId) {
        setSelectedUser(null)
        setSelectedChannel(channelId)
        setNewMessage("")
        setMessages([])
        setMembers([])

        setUnreadChannels((previous) => ({
            ...previous,
            [channelId]: false
        }))

        fetchMembers(channelId)
        fetchMessages(channelId, true)
    }

    const activeChannel = channels.find(
        (channel) => Number(channel.id) === Number(selectedChannel)
    )

    const activeUser = users.find(
        (item) => Number(getUserId(item)) === Number(selectedUser)
    )

    return (
        <div className="h-screen overflow-hidden bg-slate-100 p-3 md:p-6">
            <div className="max-w-7xl mx-auto h-full flex flex-col">

                {/* Header */}
                <div className="bg-white rounded-2xl shadow-sm p-4 md:p-5 mb-4 flex items-center justify-between shrink-0">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">
                            Chat Application
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Welcome back, {user?.username}
                        </p>
                    </div>

                    <div className="bg-indigo-100 text-indigo-700 rounded-full w-11 h-11 flex items-center justify-center font-bold">
                        {user?.username?.charAt(0).toUpperCase()}
                    </div>
                </div>

                {/* Main Layout */}
                <div className="grid grid-cols-1 grid-rows-[minmax(0,1fr)_minmax(0,2fr)] md:grid-cols-3 md:grid-rows-1 gap-4 flex-1 min-h-0">

                    {/* Sidebar */}
                    <div className="bg-white rounded-2xl shadow-sm p-4 min-h-0 flex flex-col overflow-hidden">

                        {/* Invitations */}
                        <div className="shrink-0 mb-4">
                            <h2 className="text-lg font-bold text-slate-800 mb-2">
                                Invitations
                                <span className="ml-2 text-sm bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">
                                    {invitations.length}
                                </span>
                            </h2>

                            <div className="max-h-28 overflow-y-auto">
                                {invitations.length === 0 && (
                                    <p className="text-sm text-slate-400">
                                        No pending invitations
                                    </p>
                                )}

                                {invitations.map((invitation) => (
                                    <div
                                        key={invitation.id}
                                        className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 mb-2"
                                    >
                                        <p className="font-medium text-slate-700">
                                            Channel Invitation
                                        </p>

                                        <p className="text-sm text-slate-500 mt-1">
                                            Channel ID: {invitation.channel_id}
                                        </p>

                                        <div className="flex gap-2 mt-2">
                                            <button
                                                onClick={() => acceptInvitation(invitation.id)}
                                                className="flex-1 bg-indigo-600 text-white text-sm py-2 rounded-lg"
                                            >
                                                Accept
                                            </button>

                                            <button
                                                onClick={() => rejectInvitation(invitation.id)}
                                                className="flex-1 bg-white border text-slate-600 text-sm py-2 rounded-lg"
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Create Channel */}
                        <div className="shrink-0 border-t border-slate-100 pt-3 mb-4">
                            <h2 className="text-lg font-bold text-slate-800 mb-2">
                                Create Channel
                            </h2>

                            <form onSubmit={createChannel} className="flex gap-2">
                                <input
                                    type="text"
                                    value={newChannelName}
                                    onChange={(e) => setNewChannelName(e.target.value)}
                                    placeholder="Channel name"
                                    className="flex-1 min-w-0 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-400"
                                />

                                <button
                                    type="submit"
                                    disabled={!newChannelName.trim()}
                                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-3 rounded-lg text-sm"
                                >
                                    Create
                                </button>
                            </form>
                        </div>

                        {/* Direct Messages */}
                        <div className="flex-1 min-h-0 flex flex-col border-t border-slate-100 pt-3">
                            <h2 className="text-lg font-bold text-slate-800 mb-2 shrink-0">
                                Direct Messages
                            </h2>

                            <input
                                type="text"
                                value={userSearch}
                                onChange={(e) => setUserSearch(e.target.value)}
                                placeholder="Search or add a user..."
                                className="w-full border border-slate-200 rounded-lg px-3 py-2 mb-2 text-sm outline-none focus:ring-2 focus:ring-indigo-400 shrink-0"
                            />

                            <div className="flex-1 min-h-0 overflow-y-auto">
                                {userSearch.trim() ? (
                                    filteredUsers.length > 0 ? (
                                        filteredUsers.map((item) => {
                                            const userId = getUserId(item)

                                            return (
                                                <button
                                                    key={userId}
                                                    onClick={() => {
                                                        selectDirectChat(item)
                                                        setUserSearch("")
                                                    }}
                                                    className={`w-full flex items-center gap-3 p-3 rounded-xl mb-2 text-left ${
                                                        Number(selectedUser) === Number(userId)
                                                            ? "bg-indigo-100 text-indigo-700"
                                                            : "hover:bg-slate-100 text-slate-700"
                                                    }`}
                                                >
                                                    <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold shrink-0">
                                                        {item.username?.charAt(0).toUpperCase()}
                                                    </div>

                                                    <span className="font-medium flex-1 truncate">
                                                        {item.username}
                                                    </span>

                                                    {hasUnread(userId) && (
                                                        <span className="w-2.5 h-2.5 bg-indigo-600 rounded-full shrink-0" />
                                                    )}
                                                </button>
                                            )
                                        })
                                    ) : (
                                        <p className="text-sm text-slate-400">
                                            No users found
                                        </p>
                                    )
                                ) : contacts.length > 0 ? (
                                    contacts.map((item) => {
                                        const userId = getUserId(item)

                                        return (
                                            <button
                                                key={userId}
                                                onClick={() => selectDirectChat(item)}
                                                className={`w-full flex items-center gap-3 p-3 rounded-xl mb-2 text-left ${
                                                    Number(selectedUser) === Number(userId)
                                                        ? "bg-indigo-100 text-indigo-700"
                                                        : "hover:bg-slate-100 text-slate-700"
                                                }`}
                                            >
                                                <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold shrink-0">
                                                    {item.username?.charAt(0).toUpperCase()}
                                                </div>

                                                <span className="font-medium flex-1 truncate">
                                                    {item.username}
                                                </span>

                                                {hasUnread(userId) && (
                                                    <span className="w-2.5 h-2.5 bg-indigo-600 rounded-full shrink-0" />
                                                )}
                                            </button>
                                        )
                                    })
                                ) : (
                                    <p className="text-sm text-slate-400">
                                        No conversations yet.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Channels */}
                        <div className="flex-1 min-h-0 flex flex-col border-t border-slate-100 pt-3 mt-3">
                            <h2 className="text-lg font-bold text-slate-800 mb-2 shrink-0">
                                My Channels
                            </h2>

                            <div className="flex-1 min-h-0 overflow-y-auto">
                                {channels.map((channel) => (
                                    <button
                                        key={channel.id}
                                        onClick={() => selectChannel(channel.id)}
                                        className={`w-full flex items-center gap-3 p-3 rounded-xl mb-2 text-left ${
                                            Number(selectedChannel) === Number(channel.id)
                                                ? "bg-indigo-100 text-indigo-700"
                                                : "hover:bg-slate-100 text-slate-700"
                                        }`}
                                    >
                                        <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center font-bold shrink-0">
                                            #
                                        </div>

                                        <span className="font-medium flex-1 truncate">
                                            {channel.channel_name}
                                        </span>

                                        {hasUnreadChannel(channel.id) && (
                                            <span className="w-2.5 h-2.5 bg-indigo-600 rounded-full shrink-0" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Chat Area */}
                    <div className="md:col-span-2 bg-white rounded-2xl shadow-sm flex flex-col min-h-0 overflow-hidden">

                        {/* Chat Header */}
                        <div className="p-5 border-b border-slate-100 shrink-0">
                            <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    {selectedUser ? (
                                        <div className="flex items-center gap-3">
                                            <div className="w-11 h-11 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold shrink-0">
                                                {activeUser?.username?.charAt(0).toUpperCase()}
                                            </div>

                                            <div>
                                                <h2 className="font-bold text-slate-800">
                                                    {activeUser?.username}
                                                </h2>
                                                <p className="text-sm text-slate-500">
                                                    Direct conversation
                                                </p>
                                            </div>
                                        </div>
                                    ) : selectedChannel ? (
                                        <div>
                                            <h2 className="font-bold text-slate-800 text-lg">
                                                # {activeChannel?.channel_name}
                                            </h2>
                                            <p className="text-sm text-slate-500">
                                                {members.length} channel members
                                            </p>
                                        </div>
                                    ) : (
                                        <h2 className="font-bold text-slate-800 text-lg">
                                            Select a conversation
                                        </h2>
                                    )}
                                </div>

                                {/* Chat Actions */}
                                {selectedUser && (
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            onClick={clearDirectChat}
                                            className="text-xs sm:text-sm bg-amber-50 hover:bg-amber-100 text-amber-700 px-3 py-2 rounded-lg"
                                        >
                                            Clear chat
                                        </button>

                                        <button
                                            onClick={deleteDirectChat}
                                            className="text-xs sm:text-sm bg-red-50 hover:bg-red-100 text-red-600 px-3 py-2 rounded-lg"
                                        >
                                            Delete chat
                                        </button>
                                    </div>
                                )}

                                {selectedChannel && (
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            onClick={clearChannelMessages}
                                            className="text-xs sm:text-sm bg-amber-50 hover:bg-amber-100 text-amber-700 px-3 py-2 rounded-lg"
                                        >
                                            Clear messages
                                        </button>

                                        <button
                                            onClick={deleteChannel}
                                            className="text-xs sm:text-sm bg-red-50 hover:bg-red-100 text-red-600 px-3 py-2 rounded-lg"
                                        >
                                            Delete channel
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Channel Invite and Members */}
                        {selectedChannel && (
                            <div className="p-4 border-b border-slate-100 bg-slate-50 shrink-0">
                                <div className="flex flex-col sm:flex-row gap-2">
                                    <select
                                        value={inviteUser}
                                        onChange={(e) => setInviteUser(e.target.value)}
                                        className="flex-1 border border-slate-200 rounded-lg p-2 text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-400"
                                    >
                                        <option value="">Select a user to invite</option>

                                        {users
                                            .filter((item) =>
                                                !members.some(
                                                    (member) =>
                                                        Number(getUserId(member)) === Number(getUserId(item))
                                                )
                                            )
                                            .map((item) => (
                                                <option
                                                    key={getUserId(item)}
                                                    value={getUserId(item)}
                                                >
                                                    {item.username}
                                                </option>
                                            ))}
                                    </select>

                                    <button
                                        onClick={() => sendInvitation(selectedChannel)}
                                        disabled={!inviteUser}
                                        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-5 py-2 rounded-lg text-sm font-medium"
                                    >
                                        Invite User
                                    </button>
                                </div>

                                <div className="mt-4">
                                    <p className="text-sm font-semibold text-slate-600 mb-2">
                                        Channel Members
                                    </p>

                                    <div className="flex flex-wrap gap-2">
                                        {members.map((member) => (
                                            <span
                                                key={member.id ?? member.user_id}
                                                className="bg-white border border-slate-200 text-slate-600 text-sm px-3 py-1 rounded-full"
                                            >
                                                {member.username}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Messages */}
                        <div className="flex-1 min-h-0 p-5 overflow-y-auto space-y-3">
                            {!selectedUser && !selectedChannel && (
                                <div className="h-full flex flex-col items-center justify-center text-center">
                                    <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-3xl mb-4">
                                        💬
                                    </div>

                                    <h3 className="text-lg font-bold text-slate-700">
                                        Your conversations
                                    </h3>

                                    <p className="text-sm text-slate-400 mt-2">
                                        Select a user or channel to start chatting.
                                    </p>
                                </div>
                            )}

                            {(selectedUser || selectedChannel) && messages.length === 0 && (
                                <p className="text-center text-slate-400 mt-10">
                                    No messages yet. Start the conversation!
                                </p>
                            )}

                            {messages.map((message) => {
                                const isOwnMessage =
                                    Number(message.sender_id) === Number(currentUserId)

                                return (
                                    <div
                                        key={message.id}
                                        className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
                                    >
                                        <div
                                            className={`max-w-[85%] px-4 py-3 rounded-2xl ${
                                                isOwnMessage
                                                    ? "bg-indigo-600 text-white rounded-br-sm"
                                                    : "bg-slate-100 text-slate-700 rounded-bl-sm"
                                            }`}
                                        >
                                            <p className="text-xs font-semibold mb-1 opacity-75">
                                                {isOwnMessage ? "You" : `User ${message.sender_id}`}
                                            </p>

                                            <p className="text-sm break-words">
                                                {message.message}
                                            </p>

                                            <p className={`text-[10px] mt-2 text-right ${
                                                isOwnMessage ? "text-indigo-200" : "text-slate-400"
                                            }`}>
                                                {formatTime(message.created_at)}
                                            </p>

                                            {/* Message Delete Options */}
                                            <div className="flex flex-wrap gap-2 mt-2 pt-2 border-t border-white/20">
                                                <button
                                                    onClick={() => deleteMessageForMe(message.id)}
                                                    className={`text-xs underline ${
                                                        isOwnMessage
                                                            ? "text-indigo-100"
                                                            : "text-slate-500"
                                                    }`}
                                                >
                                                    Delete for me
                                                </button>

                                                {isOwnMessage && (
                                                    <button
                                                        onClick={() => deleteMessageForEveryone(message.id)}
                                                        className="text-xs underline text-indigo-100"
                                                    >
                                                        Delete for everyone
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Message Input */}
                        {(selectedUser || selectedChannel) && (
                            <div className="p-4 border-t border-slate-100 shrink-0">
                                <form
                                    onSubmit={selectedUser ? sendDirectMessage : sendMessage}
                                    className="flex gap-2"
                                >
                                    <input
                                        type="text"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        placeholder="Write a message..."
                                        className="flex-1 min-w-0 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-400"
                                    />

                                    <button
                                        type="submit"
                                        disabled={!newMessage.trim()}
                                        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-5 rounded-xl font-medium"
                                    >
                                        Send
                                    </button>
                                </form>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Chat
