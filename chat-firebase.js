// ========== CHAT FIREBASE — СИСТЕМА ЧАТОВ ==========

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-app.js";
import { getDatabase, ref, push, set, onChildAdded, onValue, remove, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-database.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyDS_AUqvohkT0tcMy0ENf300IyrpMr5kXU",
    authDomain: "resident-chat-b5f1f.firebaseapp.com",
    projectId: "resident-chat-b5f1f",
    storageBucket: "resident-chat-b5f1f.firebasestorage.app",
    messagingSenderId: "62777247688",
    appId: "1:62777247688:web:15e2742ac5d2b67a5be2fd"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);

// Отслеживаем авторизацию
onAuthStateChanged(auth, function(user) {
    window.firebaseUser = user;
    console.log("Firebase auth state:", user ? user.email : "не в сети");
});

// ========== ОТПРАВКА СООБЩЕНИЯ ==========
window.sendMessage = function(text) {
    if (!window.firebaseUser) {
        console.error("Не авторизован в Firebase");
        return;
    }
    if (!text || text.trim().length === 0) return;
    if (text.length > 500) return;
    
    var user = window.currentUser;
    if (!user) return;
    
    var msgData = {
        text: text.trim(),
        nickname: user.nickname || 'Аноним',
        avatar: user.avatar || '',
        levelName: user.levelName || 'Выживший',
        userEmail: user.email,
        timestamp: serverTimestamp()
    };
    
    var chatPath = '';
    if (window.currentChatType === 'general') {
        chatPath = 'chats/general/messages';
    } else if (window.currentChatType === 'private') {
        chatPath = 'chats/private/' + window.currentChatId + '/messages';
    } else if (window.currentChatType === 'group') {
        chatPath = 'chats/groups/' + window.currentChatId + '/messages';
    }
    
    console.log("Отправка в:", chatPath);
    var messagesRef = ref(db, chatPath);
    var newMsgRef = push(messagesRef);
    return set(newMsgRef, msgData);
};

// ========== УДАЛЕНИЕ СООБЩЕНИЯ ==========
window.deleteMessage = function(msgId) {
    if (!window.firebaseUser) return;
    
    var chatPath = '';
    if (window.currentChatType === 'general') {
        chatPath = 'chats/general/messages/' + msgId;
    } else if (window.currentChatType === 'private') {
        chatPath = 'chats/private/' + window.currentChatId + '/messages/' + msgId;
    } else if (window.currentChatType === 'group') {
        chatPath = 'chats/groups/' + window.currentChatId + '/messages/' + msgId;
    }
    
    return remove(ref(db, chatPath));
};

// ========== СЛУШАЕМ СООБЩЕНИЯ ==========
window.listenToChat = function(chatType, chatId, callback) {
    var chatPath = '';
    if (chatType === 'general') {
        chatPath = 'chats/general/messages';
    } else if (chatType === 'private') {
        chatPath = 'chats/private/' + chatId + '/messages';
    } else if (chatType === 'group') {
        chatPath = 'chats/groups/' + chatId + '/messages';
    }
    
    console.log("Слушаем:", chatPath);
    var messagesRef = ref(db, chatPath);
    onChildAdded(messagesRef, function(snapshot) {
        var msg = snapshot.val();
        msg.id = snapshot.key;
        callback(msg);
    });
};

// ========== СОЗДАНИЕ ГРУППЫ ==========
window.createGroup = function(groupName) {
    if (!window.firebaseUser || !window.currentUser) {
        console.error("Не авторизован");
        return Promise.resolve({ ok: false, error: "Не авторизован" });
    }
    
    var groupsRef = ref(db, 'chats/groups');
    var newGroupRef = push(groupsRef);
    
    return set(newGroupRef, {
        name: groupName,
        createdBy: window.currentUser.email,
        createdAt: serverTimestamp(),
        members: [window.currentUser.email]
    }).then(function() {
        console.log("Группа создана:", newGroupRef.key);
        return { ok: true, groupId: newGroupRef.key };
    }).catch(function(error) {
        console.error("Ошибка создания группы:", error);
        return { ok: false, error: error.message };
    });
};

// ========== ЗАГРУЗКА ГРУПП ==========
window.loadGroups = function(callback) {
    var groupsRef = ref(db, 'chats/groups');
    onValue(groupsRef, function(snapshot) {
        var groups = [];
        snapshot.forEach(function(child) {
            var group = child.val();
            group.id = child.key;
            if (group.members && window.currentUser && group.members.indexOf(window.currentUser.email) !== -1) {
                groups.push(group);
            }
        });
        callback(groups);
    });
};

// ========== СОЗДАНИЕ ЛИЧНОГО ЧАТА ==========
window.createPrivateChat = function(otherUserEmail) {
    if (!window.firebaseUser || !window.currentUser) {
        console.error("Не авторизован");
        return Promise.resolve({ ok: false, error: "Не авторизован" });
    }
    
    var sorted = [window.currentUser.email, otherUserEmail].sort();
    var chatId = sorted[0].replace(/\./g, '_DOT_') + '_' + sorted[1].replace(/\./g, '_DOT_');
    
    var chatRef = ref(db, 'chats/private/' + chatId);
    return set(chatRef, {
        participants: [window.currentUser.email, otherUserEmail],
        createdBy: window.currentUser.email
    }).then(function() {
        console.log("Личный чат создан:", chatId);
        return { ok: true, chatId: chatId };
    }).catch(function(error) {
        console.error("Ошибка создания чата:", error);
        return { ok: false, error: error.message };
    });
};

// ========== ЗАГРУЗКА ЛИЧНЫХ ЧАТОВ ==========
window.loadPrivateChats = function(callback) {
    var privateRef = ref(db, 'chats/private');
    onValue(privateRef, function(snapshot) {
        var chats = [];
        snapshot.forEach(function(child) {
            var chat = child.val();
            var chatId = child.key;
            var participants = chatId.split('_');
            if (window.currentUser && participants.indexOf(window.currentUser.email.replace(/\./g, '_DOT_')) !== -1) {
                chats.push({
                    id: chatId,
                    participants: chat.participants || []
                });
            }
        });
        callback(chats);
    });
};

console.log("chat-firebase.js загружен и готов");