function test() {
  function renderMessagesView() {
    const st = window.AgriStore.state;
    const u = st.currentUser || st.stakeholders[1];
    const allOrders = st.orders || [];

    // STRICT PRIVACY & ACCESS CONTROL: Users can ONLY access chats belonging to their own account
    const myOrders = (u && u.role === 'Admin')
      ? allOrders
      : allOrders.filter((o) => (u && (o.buyerId === u.id || o.sellerId === u.id)));

    const q = chatSearchQuery.trim().toLowerCase();
    const filteredOrders = myOrders.filter((o) => {
      if (!q) return true;
      return (o.sellerName || '').toLowerCase().includes(q)
        || (o.buyerName || '').toLowerCase().includes(q)
        || (o.commodity || '').toLowerCase().includes(q)
        || (o.id || '').toLowerCase().includes(q);
    });

    const activeOrd = myOrders.find((o) => o.id === activeChatOrderId) || filteredOrders[0] || myOrders[0];
    if (activeOrd) {
      activeChatOrderId = activeOrd.id;
    } else {
      activeChatOrderId = null;
    }

    const onlineContacts = st.stakeholders.filter((s) => s.role === 'Farmer' || s.role === 'Supplier' || s.role === 'Cooperative').slice(0, 12);

    const isSelfSender = (msgSender) => {
      if (!msgSender) return false;
      const lower = msgSender.toLowerCase();
      return lower.includes((u.name || '').toLowerCase()) || lower.includes('(you)');
    };

    const peerName = activeOrd ? (activeOrd.sellerId === u.id ? activeOrd.buyerName : activeOrd.sellerName) : 'AgriMatch Producer';
    const peerInitials = getInitials(peerName);
    const activeCrop = activeOrd ? st.crops.find((c) => c.id === activeOrd.cropId) : null;

    return `
      <div class="messenger-shell ${chatInfoOpen ? 'with-info' : ''} ${mobileChatOpen ? 'mobile-chat-open' : ''}">
        <!-- LEFT PANEL: CHATS LIST & ACTIVE FARMERS -->
        <aside class="msg-sidebar">
          <div class="msg-sidebar-top">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
              <div style="display:flex;align-items:center;gap:8px;">
                <h2 style="font-size:1.15rem;font-weight:900;letter-spacing:-0.02em;margin:0;">Chats</h2>
                <span class="nv-badge">${myOrders.length}</span>
              </div>
              <button class="msg-icon-btn" title="New Message" onclick="window.AgriApp.openNewChatModal()">${window.AgriIcons.get('plus', 16)}</button>
            </div>
            <input type="search" class="msg-search-input" placeholder="Search Messenger..." value="${chatSearchQuery}" oninput="window.AgriApp.setChatSearch(this.value)" />
          </div>

          <!-- Active Now Farmers / Suppliers Stories Strip -->
          <div class="msg-stories-row" aria-label="Active Farmers and Suppliers">
            ${onlineContacts.map((c) => `
              <button class="msg-story-chip" onclick="window.AgriApp.createDirectChat('${c.id}')" title="Chat with ${c.name} (${c.town})">
                <div class="msg-avatar sm">${c.initials}<span class="msg-online-dot"></span></div>
                <span style="font-size:0.65rem;font-weight:700;color:var(--text-secondary);max-width:52px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${c.name.split(' ')[0]}</span>
              </button>
            `).join('')}
          </div>

          <!-- Conversations List -->
          <div class="msg-thread-list">
            ${myOrders.length === 0 ? `
              <div style="padding:28px 14px;text-align:center;color:var(--text-muted);font-size:0.78rem;">
                <div style="font-weight:800;margin-bottom:4px;color:var(--text-secondary);font-size:0.86rem;">No Private Chats</div>
                Your account (${u.name}) has no private chats yet. You cannot access conversations of other accounts. Tap any commodity in Marketplace to message a seller.
              </div>
            ` : (filteredOrders.length === 0 ? `
              <div style="padding:24px 14px;text-align:center;color:var(--text-muted);font-size:0.82rem;">No conversations match "${chatSearchQuery}".</div>
            ` : filteredOrders.map((o) => {
              const isAct = activeOrd && o.id === activeOrd.id;
              const isUnread = unreadOrderIds.has(o.id);
              const contact = o.sellerId === u.id ? o.buyerName : o.sellerName;
              const lastMsg = o.chatSnapshot[o.chatSnapshot.length - 1];
              const preview = lastMsg
                ? (lastMsg.type === 'receipt' ? `Order Receipt · ₱${Number(lastMsg.total || o.total).toLocaleString()}` : lastMsg.text)
                : `${o.commodity} (${o.qtyKg} kg)`;
              return `
                <button class="msg-thread-item ${isAct ? 'active' : ''}" onclick="window.AgriApp.selectChat('${o.id}')">
                  <div class="msg-avatar">${getInitials(contact)}<span class="msg-online-dot"></span></div>
                  <div style="flex:1;min-width:0;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <span style="font-weight:${isUnread ? '900' : '700'};font-size:0.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${contact}</span>
                      <span style="font-size:0.66rem;color:var(--text-muted);flex-shrink:0;">${lastMsg ? lastMsg.time.split(',').pop().trim() : 'Now'}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:2px;">
                      <span style="font-size:0.75rem;color:${isUnread ? 'var(--text-main)' : 'var(--text-muted)'};font-weight:${isUnread ? '700' : '400'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${preview}</span>
                      ${isUnread ? `<span class="msg-unread-dot"></span>` : ''}
                    </div>
                    <div style="font-size:0.65rem;color:var(--primary);font-weight:700;margin-top:2px;">#${o.id} · ${o.status}</div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </aside>

        <!-- RIGHT PANEL: ACTIVE MESSENGER THREAD -->
        <section class="msg-main">
          ${activeOrd ? `
            <!-- Chat Header -->
            <div class="msg-chat-header">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                <button class="msg-back-btn" onclick="window.AgriApp.closeMobileChat()" title="Back to Chats">←</button>
                <div class="msg-avatar sm">${peerInitials}<span class="msg-online-dot"></span></div>
                <div style="min-width:0;">
                  <div style="font-weight:800;font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${peerName}</div>
                  <div style="font-size:0.7rem;color:#16A34A;font-weight:700;">● Active now · ${activeOrd.sellerTown || 'Nueva Vizcaya'} · #${activeOrd.id}</div>
                </div>
              </div>
              <div class="msg-header-actions">
                <button class="msg-icon-btn" title="Voice Call" onclick="window.AgriAudio.playNav();window.AgriApp.showToast('📞 Calling ${peerName.replace(/'/g, '')}...')">📞</button>
                <button class="msg-icon-btn" title="Video Demo" onclick="window.AgriApp.openVideoGuideModal(5)">📹</button>
                <button class="msg-icon-btn" title="Full Transaction Receipt" onclick="window.AgriApp.openReceiptModal('${activeOrd.id}')">🧾</button>
                <button class="msg-icon-btn" title="Conversation Info" onclick="window.AgriApp.toggleChatInfo()">ℹ️</button>
              </div>
            </div>

            <!-- Message Feed -->
            <div id="msgFeedScroll" class="msg-feed">
              <div class="msg-time-divider">AgriMatch NV Verified Trade Thread · Order #${activeOrd.id} (${activeOrd.createdAt})</div>

              ${activeOrd.chatSnapshot.map((m, mIdx) => {
                const outgoing = isSelfSender(m.sender);
                const reactions = m.reactions || [];
                const safeSpeech = JSON.stringify(`${m.sender} says: ${m.type === 'receipt' ? `Order receipt for ${m.qtyKg} kilograms of ${m.commodity}, total ${m.total} pesos.` : m.text}`).replace(/"/g, '&quot;');

                if (m.type === 'receipt') {
                  const recImg = m.cropImg || (activeCrop ? activeCrop.img : 'assets/img/crops/crop_000.jpg');
                  return `
                    <div class="msg-row ${outgoing ? 'outgoing' : 'incoming'}">
                      ${!outgoing ? `<div class="msg-avatar sm">${getInitials(m.sender)}</div>` : ''}
                      <div class="msg-bubble-col">
                        <div class="msg-receipt-card">
                          <div class="msg-receipt-head">
                            <span>${window.AgriIcons.get("orders", 14)} ORDER RECEIPT #${m.orderId || activeOrd.id}</span>
                            <span style="background:rgba(255,255,255,0.2);padding:2px 7px;border-radius:999px;font-size:0.65rem;">${activeOrd.status}</span>
                          </div>
                          <div class="msg-receipt-body">
                            <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">
                              <img src="${recImg}" alt="${m.commodity}" style="width:54px;height:54px;border-radius:10px;object-fit:cover;flex-shrink:0;" />
                              <div style="min-width:0;">
                                <div style="font-weight:800;font-size:0.84rem;line-height:1.25;">${m.commodity}</div>
                                <div style="font-size:0.72rem;color:var(--text-muted);margin-top:2px;">${m.qtyKg} kg @ ₱${m.priceKg}/kg</div>
                              </div>
                            </div>
                            <div style="display:flex;justify-content:space-between;padding:6px 8px;background:var(--bg-Tint);border-radius:8px;margin-bottom:6px;">
                              <span style="color:var(--text-secondary);font-weight:600;">Agreed Total</span>
                              <b style="color:var(--primary);font-size:0.9rem;">₱${Number(m.total).toLocaleString()}</b>
                            </div>
                            <div style="font-size:0.71rem;color:var(--text-secondary);margin-bottom:8px;">📍 ${m.dropoff || activeOrd.dropoff}</div>
                            <div style="display:flex;gap:6px;">
                              <button class="btn btn-primary" style="flex:1;padding:5px 8px;font-size:0.72rem;" onclick="window.AgriApp.openReceiptModal('${activeOrd.id}')">🧾 Full Receipt</button>
                              <button class="btn btn-outline" style="padding:5px 8px;font-size:0.72rem;" onclick="window.AgriApp.advanceOrderStatus('${activeOrd.id}')">✔ Update</button>
                            </div>
                          </div>
                        </div>
                        <div class="msg-actions-bar">
                          <span style="font-size:0.66rem;color:var(--text-muted);">${m.time}</span>
                          <button class="msg-mini-act" onclick="window.AgriApp.reactToMessage('${activeOrd.id}', ${mIdx}, '👍')">👍</button>
                          <button class="msg-mini-act" onclick="window.AgriApp.reactToMessage('${activeOrd.id}', ${mIdx}, '❤️')">❤️</button>
                          <button class="msg-mini-act" onclick="window.AgriAudio.speak(${safeSpeech}, true)">${window.AgriIcons.get('talkback', 13)}</button>
                        </div>
                        ${reactions.length ? `<div class="msg-react-pill">${reactions.join(' ')}</div>` : ''}
                      </div>
                    </div>
                  `;
                }

                return `
                  <div class="msg-row ${outgoing ? 'outgoing' : 'incoming'}">
                    ${!outgoing ? `<div class="msg-avatar sm">${getInitials(m.sender)}</div>` : ''}
                    <div class="msg-bubble-col">
                      <div class="msg-bubble">
                        ${m.replyTo ? `<div class="msg-quote-box">↩ <b>${m.replyTo.sender}:</b> ${m.replyTo.text}</div>` : ''}
                        <div>${m.text}</div>
                      </div>
                      ${reactions.length ? `<div class="msg-react-pill">${reactions.join(' ')}</div>` : ''}
                      <div class="msg-actions-bar">
                        <span style="font-size:0.65rem;color:var(--text-muted);">${m.time}</span>
                        <button class="msg-mini-act" onclick="window.AgriApp.reactToMessage('${activeOrd.id}', ${mIdx}, '👍')">👍</button>
                        <button class="msg-mini-act" onclick="window.AgriApp.reactToMessage('${activeOrd.id}', ${mIdx}, '❤️')">❤️</button>
                        <button class="msg-mini-act" onclick="window.AgriApp.reactToMessage('${activeOrd.id}', ${mIdx}, '🌾')">🌾</button>
                        <button class="msg-mini-act" onclick="window.AgriApp.setChatReplyTo('${activeOrd.id}', ${mIdx})">↩</button>
                        <button class="msg-mini-act" onclick="window.AgriAudio.speak(${safeSpeech}, true)">${window.AgriIcons.get('talkback', 13)}</button>
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}

              ${typingOrderId === activeOrd.id ? `
                <div class="msg-typing">
                  <span>${peerName.split(' ')[0]} is typing</span>
                  <span class="dot"></span><span class="dot"></span><span class="dot"></span>
                </div>
              ` : ''}
            </div>

            <!-- Quick Reply Chips -->
            <div class="msg-quick-chips">
              <button class="msg-chip-btn" onclick="window.AgriApp.sendChatReply('${activeOrd.id}', '📍 Can we confirm the NVAT Bambang drop-off schedule?')">📍 Confirm drop-off</button>
              <button class="msg-chip-btn" onclick="window.AgriApp.sendChatReply('${activeOrd.id}', '🚚 Is the harvest ready for pickup today?')">🚚 Ready for pickup?</button>
              <button class="msg-chip-btn" onclick="window.AgriApp.sendChatReply('${activeOrd.id}', '💰 Price and grade confirmed! Thank you.')">💰 Confirm price</button>
              <button class="msg-chip-btn" onclick="window.AgriApp.sendReceiptCard('${activeOrd.id}')"><span style="display:inline-flex;align-items:center;gap:4px;">${window.AgriIcons.get("orders", 13)} Send Receipt</span></button>
            </div>

            <!-- Reply-To Quote Banner -->
            ${chatReplyTo ? `
              <div style="display:flex;align-items:center;justify-content:space-between;padding:6px 14px;background:var(--bg-Tint);border-top:1px solid var(--border-color);font-size:0.75rem;">
                <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">↩ Replying to <b>${chatReplyTo.sender}</b>: "${chatReplyTo.text}"</span>
                <button onclick="window.AgriApp.clearChatReplyTo()" style="font-weight:800;padding:0 6px;">✕</button>
              </div>
            ` : ''}

            <!-- Messenger Composer -->
            <div class="msg-composer">
              ${chatEmojiOpen ? `
                <div class="msg-emoji-popover">
                  ${['👍', '❤️', '🌾', '🥬', '🍅', '🚚', '✅', '🙏'].map((em) => `
                    <button onclick="window.AgriApp.sendChatReply('${activeOrd.id}', '${em}', true)">${em}</button>
                  `).join('')}
                </div>
              ` : ''}
              <button class="msg-icon-btn" title="Send Order Receipt Card" onclick="window.AgriApp.sendReceiptCard('${activeOrd.id}')">🧾</button>
              <button class="msg-icon-btn" title="Quick Reactions" onclick="window.AgriApp.toggleChatEmoji()">${window.AgriIcons.get("star", 15)}</button>
              <input id="chatInp_${activeOrd.id}" type="text" class="msg-pill-input" placeholder="Aa"
                     oninput="var b=document.getElementById('msgSendBtn_${activeOrd.id}'); if(b) b.textContent=this.value.trim() ? '➤' : '👍';"
                     onkeydown="if(event.key==='Enter'){event.preventDefault();window.AgriApp.sendChatReply('${activeOrd.id}');}" />
              <button id="msgSendBtn_${activeOrd.id}" class="msg-icon-btn" style="background:var(--primary);color:#FFF;" title="Send" onclick="window.AgriApp.sendChatReply('${activeOrd.id}')">👍</button>
            </div>
          ` : `
            <div style="margin:auto;text-align:center;padding:24px;color:var(--text-muted);">Select a conversation or order from the Marketplace to start chatting.</div>
          `}
        </section>

        <!-- OPTIONAL RIGHT DRAWER: CONVERSATION INFO & ORDER DETAILS -->
        ${chatInfoOpen && activeOrd ? `
          <aside class="msg-info-drawer">
            <div style="text-align:center;padding-bottom:10px;border-bottom:1px solid var(--border-color);">
              <div class="msg-avatar lg" style="margin:0 auto 8px;">${peerInitials}<span class="msg-online-dot"></span></div>
              <div style="font-weight:800;font-size:0.95rem;">${peerName}</div>
              <div style="font-size:0.72rem;color:#16A34A;font-weight:700;">✔ RSBSA Verified · ${activeOrd.sellerTown || 'Nueva Vizcaya'}</div>
            </div>
            <div style="background:var(--bg-Tint);padding:10px;border-radius:12px;font-size:0.76rem;">
              <div style="font-weight:800;color:var(--primary);margin-bottom:4px;">ACTIVE ORDER #${activeOrd.id}</div>
              <div><b>${activeOrd.commodity}</b></div>
              <div style="color:var(--text-secondary);">${activeOrd.qtyKg} kg @ ₱${activeOrd.priceKg}/kg</div>
              <div style="font-weight:900;font-size:0.95rem;margin-top:4px;color:var(--primary);">₱${activeOrd.total.toLocaleString()}</div>
              <div style="font-size:0.7rem;color:var(--text-muted);margin-top:4px;">Status: <b>${activeOrd.status}</b></div>
            </div>
            <button class="btn btn-primary" style="width:100%;font-size:0.78rem;" onclick="window.AgriApp.openReceiptModal('${activeOrd.id}')">🧾 Full Order Receipt</button>
            <button class="btn btn-outline" style="width:100%;font-size:0.78rem;" onclick="window.AgriApp.advanceOrderStatus('${activeOrd.id}')">✔ Update Delivery Status</button>
            <button class="btn btn-outline" style="width:100%;font-size:0.78rem;" onclick="window.AgriApp.openMarketplaceMapView('map')">📍 View on GIS Map</button>
          </aside>
        ` : ''}
      </div>
    `;
  }

  /* --- 6.5 ORDERS (Scoped to Current Account) --- */

}
