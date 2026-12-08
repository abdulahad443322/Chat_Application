
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from security import hash_password, verify_password
import models
import schemas
from auth import create_access_token, get_current_user
from database import engine, get_db
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

models.Base.metadata.create_all(bind=engine)


@app.post("/register", response_model=schemas.UserResponse)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = models.User(
        username=user.username,
        email=user.email,
        password=hash_password(user.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


@app.post("/login", response_model=schemas.Token)
def login_user(user: schemas.UserLogin, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if not existing_user or not verify_password(user.password, existing_user.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    access_token = create_access_token(data={"sub": str(existing_user.id)})

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@app.get("/profile")
def get_profile(
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(
        models.User.id == user_id
    ).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "id": user.id,
        "username": user.username,
        "email": user.email
    }


# ---------------- CHANNELS ----------------

@app.post("/channels", response_model=schemas.ChannelResponse)
def create_channel(
    channel: schemas.ChannelCreate,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_channel = models.Channel(
        channel_name=channel.channel_name,
        created_by=user_id
    )

    db.add(new_channel)
    db.commit()
    db.refresh(new_channel)

    new_member = models.ChannelMember(
        user_id=user_id,
        channel_id=new_channel.id
    )

    db.add(new_member)
    db.commit()

    return new_channel


@app.post(
    "/channels/{channel_id}/invite",
    response_model=schemas.ChannelInvitationResponse
)
def invite_user(
    channel_id: int,
    invitation: schemas.ChannelInvitationCreate,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    channel = db.query(models.Channel).filter(
        models.Channel.id == channel_id
    ).first()

    if not channel:
        raise HTTPException(status_code=404, detail="Channel not found")

    membership = db.query(models.ChannelMember).filter(
        models.ChannelMember.channel_id == channel_id,
        models.ChannelMember.user_id == user_id
    ).first()

    if not membership:
        raise HTTPException(
            status_code=403,
            detail="Only channel members can invite users"
        )

    invited_user = db.query(models.User).filter(
        models.User.id == invitation.invited_user_id
    ).first()

    if not invited_user:
        raise HTTPException(status_code=404, detail="User not found")

    if user_id == invitation.invited_user_id:
        raise HTTPException(status_code=400, detail="You cannot invite yourself")

    existing_member = db.query(models.ChannelMember).filter(
        models.ChannelMember.channel_id == channel_id,
        models.ChannelMember.user_id == invitation.invited_user_id
    ).first()

    if existing_member:
        raise HTTPException(
            status_code=400,
            detail="User is already a channel member"
        )

    existing_invitation = db.query(models.ChannelInvitation).filter(
        models.ChannelInvitation.channel_id == channel_id,
        models.ChannelInvitation.invited_user_id == invitation.invited_user_id,
        models.ChannelInvitation.status == "pending"
    ).first()

    if existing_invitation:
        raise HTTPException(status_code=400, detail="Invitation already sent")

    new_invitation = models.ChannelInvitation(
        channel_id=channel_id,
        invited_by=user_id,
        invited_user_id=invitation.invited_user_id
    )

    db.add(new_invitation)
    db.commit()
    db.refresh(new_invitation)

    return new_invitation


@app.post("/invitations/{invitation_id}/accept")
def accept_invitation(
    invitation_id: int,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    invitation = db.query(models.ChannelInvitation).filter(
        models.ChannelInvitation.id == invitation_id
    ).first()

    if not invitation:
        raise HTTPException(status_code=404, detail="Invitation not found")

    if invitation.invited_user_id != user_id:
        raise HTTPException(status_code=403, detail="This invitation is not for you")

    if invitation.status != "pending":
        raise HTTPException(status_code=400, detail="Invitation is no longer pending")

    new_member = models.ChannelMember(
        user_id=user_id,
        channel_id=invitation.channel_id
    )

    db.add(new_member)
    invitation.status = "accepted"
    db.commit()

    return {
        "message": "Invitation accepted successfully",
        "channel_id": invitation.channel_id
    }


@app.post("/invitations/{invitation_id}/reject")
def reject_invitation(
    invitation_id: int,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    invitation = db.query(models.ChannelInvitation).filter(
        models.ChannelInvitation.id == invitation_id
    ).first()

    if not invitation:
        raise HTTPException(status_code=404, detail="Invitation not found")

    if invitation.invited_user_id != user_id:
        raise HTTPException(status_code=403, detail="This invitation is not for you")

    if invitation.status != "pending":
        raise HTTPException(status_code=400, detail="Invitation is no longer pending")

    invitation.status = "rejected"
    db.commit()

    return {"message": "Invitation rejected successfully"}


@app.get(
    "/invitations",
    response_model=list[schemas.ChannelInvitationResponse]
)
def get_my_invitations(
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    invitations = db.query(models.ChannelInvitation).filter(
        models.ChannelInvitation.invited_user_id == user_id,
        models.ChannelInvitation.status == "pending"
    ).order_by(
        models.ChannelInvitation.created_at.desc()
    ).all()

    return invitations


@app.get("/channels", response_model=list[schemas.ChannelResponse])
def get_my_channels(
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    channels = db.query(models.Channel).join(
        models.ChannelMember,
        models.Channel.id == models.ChannelMember.channel_id
    ).filter(
        models.ChannelMember.user_id == user_id
    ).all()

    return channels


@app.get("/channels/{channel_id}/members")
def get_channel_members(
    channel_id: int,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    channel = db.query(models.Channel).filter(
        models.Channel.id == channel_id
    ).first()

    if not channel:
        raise HTTPException(status_code=404, detail="Channel not found")

    membership = db.query(models.ChannelMember).filter(
        models.ChannelMember.channel_id == channel_id,
        models.ChannelMember.user_id == user_id
    ).first()

    if not membership:
        raise HTTPException(
            status_code=403,
            detail="You are not a member of this channel"
        )

    members = db.query(models.User).join(
        models.ChannelMember,
        models.User.id == models.ChannelMember.user_id
    ).filter(
        models.ChannelMember.channel_id == channel_id
    ).all()

    return members


# Permanently delete channel (creator only)
@app.delete("/channels/{channel_id}")
def delete_channel(
    channel_id: int,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    channel = db.query(models.Channel).filter(
        models.Channel.id == channel_id
    ).first()

    if not channel:
        raise HTTPException(status_code=404, detail="Channel not found")

    if channel.created_by != user_id:
        raise HTTPException(
            status_code=403,
            detail="Only the channel creator can delete this channel"
        )

    message_ids = db.query(models.Message.id).filter(
        models.Message.channel_id == channel_id
    ).all()

    message_ids = [item[0] for item in message_ids]

    if message_ids:
        db.query(models.HiddenMessage).filter(
            models.HiddenMessage.message_id.in_(message_ids)
        ).delete(synchronize_session=False)

        db.query(models.DirectMessageRead).filter(
            models.DirectMessageRead.last_read_message_id.in_(message_ids)
        ).update(
            {"last_read_message_id": None},
            synchronize_session=False
        )

        db.query(models.ChannelMessageRead).filter(
            models.ChannelMessageRead.last_read_message_id.in_(message_ids)
        ).update(
            {"last_read_message_id": None},
            synchronize_session=False
        )

    db.query(models.Message).filter(
        models.Message.channel_id == channel_id
    ).delete(synchronize_session=False)

    db.query(models.ChannelMessageRead).filter(
        models.ChannelMessageRead.channel_id == channel_id
    ).delete(synchronize_session=False)

    db.query(models.ChannelMember).filter(
        models.ChannelMember.channel_id == channel_id
    ).delete(synchronize_session=False)

    db.query(models.ChannelInvitation).filter(
        models.ChannelInvitation.channel_id == channel_id
    ).delete(synchronize_session=False)

    db.delete(channel)
    db.commit()

    return {"message": "Channel deleted permanently"}


# ---------------- MESSAGES ----------------

@app.post("/messages", response_model=schemas.MessageResponse)
def send_message(
    message: schemas.MessageCreate,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if (message.receiver_id is None) == (message.channel_id is None):
        raise HTTPException(
            status_code=400,
            detail="Provide either receiver_id or channel_id"
        )

    if message.receiver_id is not None:
        receiver = db.query(models.User).filter(
            models.User.id == message.receiver_id
        ).first()

        if not receiver:
            raise HTTPException(status_code=404, detail="Receiver not found")

        if message.receiver_id == user_id:
            raise HTTPException(status_code=400, detail="You cannot message yourself")

        # Restore the direct chat for both users
        db.query(models.HiddenDirectChat).filter(
            models.HiddenDirectChat.user_id == user_id,
            models.HiddenDirectChat.other_user_id == message.receiver_id
        ).delete(synchronize_session=False)

        db.query(models.HiddenDirectChat).filter(
            models.HiddenDirectChat.user_id == message.receiver_id,
            models.HiddenDirectChat.other_user_id == user_id
        ).delete(synchronize_session=False)

    if message.channel_id is not None:
        membership = db.query(models.ChannelMember).filter(
            models.ChannelMember.channel_id == message.channel_id,
            models.ChannelMember.user_id == user_id
        ).first()

        if not membership:
            raise HTTPException(
                status_code=403,
                detail="You are not a member of this channel"
            )

    new_message = models.Message(
        sender_id=user_id,
        receiver_id=message.receiver_id,
        channel_id=message.channel_id,
        message=message.message
    )

    db.add(new_message)
    db.commit()
    db.refresh(new_message)

    return new_message


@app.get(
    "/messages/direct/{other_user_id}",
    response_model=list[schemas.MessageResponse]
)
def get_direct_messages(
    other_user_id: int,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    hidden_message_ids = db.query(
        models.HiddenMessage.message_id
    ).filter(
        models.HiddenMessage.user_id == user_id
    )

    messages = db.query(models.Message).filter(
        models.Message.channel_id == None,
        (
            (models.Message.sender_id == user_id) &
            (models.Message.receiver_id == other_user_id)
        ) |
        (
            (models.Message.sender_id == other_user_id) &
            (models.Message.receiver_id == user_id)
        ),
        ~models.Message.id.in_(hidden_message_ids)
    ).order_by(
        models.Message.created_at.asc()
    ).all()

    return messages


@app.get(
    "/messages/channel/{channel_id}",
    response_model=list[schemas.MessageResponse]
)
def get_channel_messages(
    channel_id: int,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    membership = db.query(models.ChannelMember).filter(
        models.ChannelMember.channel_id == channel_id,
        models.ChannelMember.user_id == user_id
    ).first()

    if not membership:
        raise HTTPException(status_code=403, detail="Not authorized")

    hidden_message_ids = db.query(
        models.HiddenMessage.message_id
    ).filter(
        models.HiddenMessage.user_id == user_id
    )

    messages = db.query(models.Message).filter(
        models.Message.channel_id == channel_id,
        ~models.Message.id.in_(hidden_message_ids)
    ).order_by(
        models.Message.created_at.asc()
    ).all()

    return messages


@app.get("/users", response_model=list[schemas.UserResponse])
def get_users(
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    users = db.query(models.User).filter(
        models.User.id != current_user
    ).all()

    return users


@app.get("/messages/contacts", response_model=list[schemas.UserResponse])
def get_direct_contacts(
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    sent_messages = db.query(models.Message.receiver_id).filter(
        models.Message.sender_id == user_id,
        models.Message.channel_id == None,
        models.Message.receiver_id != None
    ).all()

    received_messages = db.query(models.Message.sender_id).filter(
        models.Message.receiver_id == user_id,
        models.Message.channel_id == None
    ).all()

    contact_ids = {
        item[0] for item in sent_messages + received_messages
    }

    hidden_chats = db.query(
        models.HiddenDirectChat.other_user_id
    ).filter(
        models.HiddenDirectChat.user_id == user_id
    ).all()

    hidden_ids = {item[0] for item in hidden_chats}
    contact_ids -= hidden_ids

    contacts = db.query(models.User).filter(
        models.User.id.in_(contact_ids)
    ).all()

    return contacts


# ---------------- UNREAD DIRECT MESSAGES ----------------

@app.get("/messages/direct/{other_user_id}/unread")
def check_direct_unread(
    other_user_id: int,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    latest_message_id = db.query(
        func.max(models.Message.id)
    ).filter(
        models.Message.sender_id == other_user_id,
        models.Message.receiver_id == user_id,
        models.Message.channel_id == None
    ).scalar() or 0

    read_record = db.query(models.DirectMessageRead).filter(
        models.DirectMessageRead.user_id == user_id,
        models.DirectMessageRead.other_user_id == other_user_id
    ).first()

    last_read_id = (
        read_record.last_read_message_id
        if read_record and read_record.last_read_message_id
        else 0
    )

    return {"unread": latest_message_id > last_read_id}


@app.post("/messages/direct/{other_user_id}/read")
def mark_direct_messages_read(
    other_user_id: int,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    latest_message_id = db.query(
        func.max(models.Message.id)
    ).filter(
        models.Message.channel_id == None,
        (
            (models.Message.sender_id == user_id) &
            (models.Message.receiver_id == other_user_id)
        ) |
        (
            (models.Message.sender_id == other_user_id) &
            (models.Message.receiver_id == user_id)
        )
    ).scalar()

    read_record = db.query(models.DirectMessageRead).filter(
        models.DirectMessageRead.user_id == user_id,
        models.DirectMessageRead.other_user_id == other_user_id
    ).first()

    if not read_record:
        read_record = models.DirectMessageRead(
            user_id=user_id,
            other_user_id=other_user_id,
            last_read_message_id=latest_message_id
        )
        db.add(read_record)
    else:
        read_record.last_read_message_id = latest_message_id

    db.commit()

    return {"message": "Direct messages marked as read"}


# ---------------- UNREAD CHANNEL MESSAGES ----------------

@app.get("/messages/channel/{channel_id}/unread")
def check_channel_unread(
    channel_id: int,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    membership = db.query(models.ChannelMember).filter(
        models.ChannelMember.channel_id == channel_id,
        models.ChannelMember.user_id == user_id
    ).first()

    if not membership:
        raise HTTPException(status_code=403, detail="Not authorized")

    latest_message_id = db.query(
        func.max(models.Message.id)
    ).filter(
        models.Message.channel_id == channel_id,
        models.Message.sender_id != user_id
    ).scalar() or 0

    read_record = db.query(models.ChannelMessageRead).filter(
        models.ChannelMessageRead.user_id == user_id,
        models.ChannelMessageRead.channel_id == channel_id
    ).first()

    last_read_id = (
        read_record.last_read_message_id
        if read_record and read_record.last_read_message_id
        else 0
    )

    return {"unread": latest_message_id > last_read_id}


@app.post("/messages/channel/{channel_id}/read")
def mark_channel_messages_read(
    channel_id: int,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    membership = db.query(models.ChannelMember).filter(
        models.ChannelMember.channel_id == channel_id,
        models.ChannelMember.user_id == user_id
    ).first()

    if not membership:
        raise HTTPException(status_code=403, detail="Not authorized")

    latest_message_id = db.query(
        func.max(models.Message.id)
    ).filter(
        models.Message.channel_id == channel_id
    ).scalar()

    read_record = db.query(models.ChannelMessageRead).filter(
        models.ChannelMessageRead.user_id == user_id,
        models.ChannelMessageRead.channel_id == channel_id
    ).first()

    if not read_record:
        read_record = models.ChannelMessageRead(
            user_id=user_id,
            channel_id=channel_id,
            last_read_message_id=latest_message_id
        )
        db.add(read_record)
    else:
        read_record.last_read_message_id = latest_message_id

    db.commit()

    return {"message": "Channel messages marked as read"}


# ---------------- MESSAGE DELETION ----------------

@app.delete("/messages/{message_id}/me")
def delete_message_for_me(
    message_id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user)
):
    message = db.query(models.Message).filter(
        models.Message.id == message_id
    ).first()

    if not message:
        raise HTTPException(status_code=404, detail="Message not found")

    if message.channel_id:
        member = db.query(models.ChannelMember).filter(
            models.ChannelMember.channel_id == message.channel_id,
            models.ChannelMember.user_id == user_id
        ).first()

        if not member:
            raise HTTPException(status_code=403, detail="Not authorized")

    elif user_id not in [message.sender_id, message.receiver_id]:
        raise HTTPException(status_code=403, detail="Not authorized")

    already_hidden = db.query(models.HiddenMessage).filter(
        models.HiddenMessage.user_id == user_id,
        models.HiddenMessage.message_id == message_id
    ).first()

    if not already_hidden:
        db.add(models.HiddenMessage(
            user_id=user_id,
            message_id=message_id
        ))

    db.commit()

    return {"message": "Message deleted for you"}


@app.delete("/messages/{message_id}/everyone")
def delete_message_for_everyone(
    message_id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user)
):
    message = db.query(models.Message).filter(
        models.Message.id == message_id
    ).first()

    if not message:
        raise HTTPException(status_code=404, detail="Message not found")

    if message.sender_id != user_id:
        raise HTTPException(
            status_code=403,
            detail="Only the sender can delete this message for everyone"
        )

    db.query(models.HiddenMessage).filter(
        models.HiddenMessage.message_id == message_id
    ).delete(synchronize_session=False)

    db.query(models.DirectMessageRead).filter(
        models.DirectMessageRead.last_read_message_id == message_id
    ).update(
        {"last_read_message_id": None},
        synchronize_session=False
    )

    db.query(models.ChannelMessageRead).filter(
        models.ChannelMessageRead.last_read_message_id == message_id
    ).update(
        {"last_read_message_id": None},
        synchronize_session=False
    )

    db.delete(message)
    db.commit()

    return {"message": "Message deleted for everyone"}


# ---------------- CLEAR MESSAGES ----------------

@app.delete("/messages/direct/{other_user_id}/clear")
def clear_direct_messages(
    other_user_id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user)
):
    messages = db.query(models.Message).filter(
        models.Message.channel_id == None,
        (
            (models.Message.sender_id == user_id) &
            (models.Message.receiver_id == other_user_id)
        ) |
        (
            (models.Message.sender_id == other_user_id) &
            (models.Message.receiver_id == user_id)
        )
    ).all()

    for message in messages:
        exists = db.query(models.HiddenMessage).filter(
            models.HiddenMessage.user_id == user_id,
            models.HiddenMessage.message_id == message.id
        ).first()

        if not exists:
            db.add(models.HiddenMessage(
                user_id=user_id,
                message_id=message.id
            ))

    latest_message = max(
        (message.id for message in messages),
        default=None
    )

    read_record = db.query(models.DirectMessageRead).filter(
        models.DirectMessageRead.user_id == user_id,
        models.DirectMessageRead.other_user_id == other_user_id
    ).first()

    if read_record:
        read_record.last_read_message_id = latest_message
    elif latest_message:
        db.add(models.DirectMessageRead(
            user_id=user_id,
            other_user_id=other_user_id,
            last_read_message_id=latest_message
        ))

    db.commit()

    return {"message": "Chat cleared for you"}


@app.delete("/messages/channel/{channel_id}/clear")
def clear_channel_messages(
    channel_id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user)
):
    member = db.query(models.ChannelMember).filter(
        models.ChannelMember.channel_id == channel_id,
        models.ChannelMember.user_id == user_id
    ).first()

    if not member:
        raise HTTPException(status_code=403, detail="Not authorized")

    messages = db.query(models.Message).filter(
        models.Message.channel_id == channel_id
    ).all()

    for message in messages:
        exists = db.query(models.HiddenMessage).filter(
            models.HiddenMessage.user_id == user_id,
            models.HiddenMessage.message_id == message.id
        ).first()

        if not exists:
            db.add(models.HiddenMessage(
                user_id=user_id,
                message_id=message.id
            ))

    latest_message = max(
        (message.id for message in messages),
        default=None
    )

    read_record = db.query(models.ChannelMessageRead).filter(
        models.ChannelMessageRead.user_id == user_id,
        models.ChannelMessageRead.channel_id == channel_id
    ).first()

    if read_record:
        read_record.last_read_message_id = latest_message
    elif latest_message:
        db.add(models.ChannelMessageRead(
            user_id=user_id,
            channel_id=channel_id,
            last_read_message_id=latest_message
        ))

    db.commit()

    return {"message": "Channel messages cleared for you"}


# ---------------- DELETE DIRECT CHAT ----------------

@app.delete("/messages/direct/{other_user_id}")
def delete_direct_chat(
    other_user_id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user)
):
    if user_id == other_user_id:
        raise HTTPException(
            status_code=400,
            detail="You cannot delete your own chat"
        )

    chat = db.query(models.HiddenDirectChat).filter(
        models.HiddenDirectChat.user_id == user_id,
        models.HiddenDirectChat.other_user_id == other_user_id
    ).first()

    if not chat:
        db.add(models.HiddenDirectChat(
            user_id=user_id,
            other_user_id=other_user_id
        ))
        db.commit()

    return {"message": "Chat deleted for you"}
