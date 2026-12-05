import os
import re
import qrcode
from io import BytesIO
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import (
    Application,
    CommandHandler,
    MessageHandler,
    CallbackQueryHandler,
    ConversationHandler,
    ContextTypes,
    filters
)

# ========== CONFIGURATION ==========
TELEGRAM_BOT_TOKEN = "8152868633:AAElQE4KM3kLsO7e-XgT21uY5swlvxd2X8w"  # Replace with your bot token from @BotFather

# Conversation states
AMOUNT, PAYER, RECIPIENT = range(3)


# ========== HELPER FUNCTIONS ==========

def generate_upi_link(recipient_upi, amount, note):
    """Generate UPI payment deep link"""
    note_encoded = note.replace(' ', '%20')
    return f"upi://pay?pa={recipient_upi}&am={amount}&cu=INR&tn={note_encoded}"


def generate_qr_code(upi_link):
    """Generate QR code image from UPI link"""
    qr = qrcode.QRCode(version=1, box_size=10, border=4)
    qr.add_data(upi_link)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    bio = BytesIO()
    img.save(bio, 'PNG')
    bio.seek(0)
    return bio


def validate_upi_id(upi_id):
    """Validate UPI ID format (must contain @)"""
    return '@' in upi_id and len(upi_id.split('@')) == 2


def validate_amount(amount_str):
    """Validate and extract amount from input"""
    # Remove any text after the number
    match = re.match(r'^(\d+(?:\.\d{1,2})?)', amount_str.strip())
    if match:
        amount = float(match.group(1))
        if amount > 0:
            return amount
    return None


def extract_note(amount_input):
    """Extract payment note from amount input"""
    # Split by first number sequence
    parts = re.split(r'^\d+(?:\.\d{1,2})?\s*', amount_input.strip(), maxsplit=1)
    if len(parts) > 1 and parts[1]:
        return parts[1].strip()
    return "Payment Request"


# ========== COMMAND HANDLERS ==========

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle /start command"""
    welcome_msg = """
🙏 Welcome to UPI Payment Request Bot!

This bot helps you create UPI payment requests with QR codes.

📝 *Commands:*
/request - Create a new payment request
/cancel - Cancel current operation
/help - Show detailed help

🚀 *Quick Start:*
Just type /request to begin!
"""
    await update.message.reply_text(welcome_msg, parse_mode='Markdown')


async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle /help command"""
    help_msg = """
📖 *HOW TO USE THIS BOT*

*Step 1:* Start a request
→ Send: `/request`

*Step 2:* Enter amount
→ Format: `500` or `500 for groceries`
→ Examples: `100`, `1500.50 dinner bill`

*Step 3:* Enter payer details
→ Phone: `9876543210`
→ UPI ID: `john@paytm`
→ Telegram: `@username`

*Step 4:* Enter recipient UPI ID
→ Format: `name@bank`
→ Examples: `merchant@paytm`, `9876543210@ybl`

*Step 5:* Forward the payment request
→ Bot sends you a message with "Pay Now" button
→ Forward it to the payer
→ They click the button and complete payment!

⚠️ *IMPORTANT:*
- Amount must be a positive number
- UPI ID must contain @ symbol
- Bot creates request only, doesn't handle payments
- You must forward the message to payer manually

Need help? Use /cancel to stop anytime.
"""
    await update.message.reply_text(help_msg, parse_mode='Markdown')


# ========== CONVERSATION HANDLERS ==========

async def request_payment(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Start payment request conversation"""
    context.user_data.clear()
    
    msg = """
💰 *CREATE PAYMENT REQUEST*

*Step 1 of 3:* Enter the amount

📝 *Format:*
• Just number: `500`
• With note: `500 for dinner`
• Decimal: `1500.50 monthly rent`

*Examples:*
✅ `100`
✅ `250.50 groceries`
✅ `1000 restaurant bill`

❌ Avoid: letters before number, negative values

Type /cancel to stop.
"""
    await update.message.reply_text(msg, parse_mode='Markdown')
    return AMOUNT


async def get_amount(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Process amount input"""
    user_input = update.message.text.strip()
    
    # Validate amount
    amount = validate_amount(user_input)
    if not amount:
        await update.message.reply_text(
            "❌ Invalid amount!\n\n"
            "Please enter a valid positive number.\n"
            "Examples: `500`, `1500.50 for rent`\n\n"
            "Or /cancel to stop.",
            parse_mode='Markdown'
        )
        return AMOUNT
    
    # Extract note
    note = extract_note(user_input)
    
    # Store data
    context.user_data['amount'] = amount
    context.user_data['note'] = note
    
    msg = f"""
✅ Amount: ₹{amount:.2f}
📝 Note: {note}

*Step 2 of 3:* Who should pay?

📝 *Formats Accepted:*
• Phone number: `9876543210`
• UPI ID: `john@paytm`
• Telegram: `@username`

*Examples:*
✅ `9876543210`
✅ `friend@paytm`
✅ `@john_doe`

Type /cancel to stop.
"""
    await update.message.reply_text(msg, parse_mode='Markdown')
    return PAYER


async def get_payer(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Process payer information"""
    payer_input = update.message.text.strip()
    
    # Basic validation
    if len(payer_input) < 3:
        await update.message.reply_text(
            "❌ Invalid payer information!\n\n"
            "Please enter:\n"
            "• Phone: `9876543210`\n"
            "• UPI ID: `john@paytm`\n"
            "• Telegram: `@username`\n\n"
            "Or /cancel to stop.",
            parse_mode='Markdown'
        )
        return PAYER
    
    # Store payer info
    context.user_data['payer'] = payer_input
    
    msg = f"""
✅ Payer: {payer_input}

*Step 3 of 3:* Where should the money go?

📝 *Format:* `name@bank`

*Examples:*
✅ `merchant@paytm`
✅ `shop@ybl`
✅ `9876543210@paytm`
✅ `myname@oksbi`

⚠️ *Must include @ symbol!*

Type /cancel to stop.
"""
    await update.message.reply_text(msg, parse_mode='Markdown')
    return RECIPIENT


async def get_recipient(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Process recipient UPI and generate payment request"""
    recipient_upi = update.message.text.strip()
    
    # Validate UPI ID
    if not validate_upi_id(recipient_upi):
        await update.message.reply_text(
            "❌ Invalid UPI ID!\n\n"
            "UPI ID must contain @ symbol.\n\n"
            "*Format:* `name@bank`\n"
            "*Examples:* `merchant@paytm`, `9876543210@ybl`\n\n"
            "Or /cancel to stop.",
            parse_mode='Markdown'
        )
        return RECIPIENT
    
    # Get stored data
    amount = context.user_data['amount']
    note = context.user_data['note']
    payer = context.user_data['payer']
    
    # Generate UPI link and QR code
    upi_link = generate_upi_link(recipient_upi, amount, note)
    qr_code_image = generate_qr_code(upi_link)
    
    # Create payment request message
    payment_msg = f"""
💳 *PAYMENT REQUEST*

💰 Amount: ₹{amount:.2f}
📝 Note: {note}
👤 Payer: {payer}
🏦 Pay to: {recipient_upi}

👇 Click button below to pay instantly!
"""
    
    # Create inline keyboard with payment button
    keyboard = [
        [InlineKeyboardButton("💳 Pay Now", url=upi_link)],
        [InlineKeyboardButton("📱 Show QR Code", callback_data='show_qr')]
    ]
    reply_markup = InlineKeyboardMarkup(keyboard)
    
    # Send payment request
    await update.message.reply_text(
        payment_msg,
        parse_mode='Markdown',
        reply_markup=reply_markup
    )
    
    # Store QR code for callback
    context.user_data['qr_code'] = qr_code_image
    context.user_data['upi_link'] = upi_link
    
    # Send instructions
    instructions = """
✅ *Payment request created!*

📤 *Next Steps:*
1. Forward the above message to the payer
2. They click "Pay Now" button
3. Their UPI app opens with pre-filled details
4. Payment completed! 🎉

💡 *Tip:* You can also show QR code for scanning.

Create another? Use /request
"""
    await update.message.reply_text(instructions, parse_mode='Markdown')
    
    return ConversationHandler.END


async def cancel(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Cancel the conversation"""
    context.user_data.clear()
    await update.message.reply_text(
        "❌ Payment request cancelled.\n\n"
        "Start again with /request"
    )
    return ConversationHandler.END


async def button_callback(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle button callbacks for QR code"""
    query = update.callback_query
    await query.answer()
    
    if query.data == 'show_qr':
        qr_code = context.user_data.get('qr_code')
        if qr_code:
            qr_code.seek(0)  # Reset file pointer
            await query.message.reply_photo(
                photo=qr_code,
                caption="📱 Scan this QR code with any UPI app to pay"
            )
        else:
            await query.message.reply_text("QR code not available. Please create a new request.")


# ========== MAIN FUNCTION ==========

def main():
    """Start the bot"""
    # Create application
    application = Application.builder().token(TELEGRAM_BOT_TOKEN).build()
    
    # Create conversation handler
    conv_handler = ConversationHandler(
        entry_points=[CommandHandler('request', request_payment)],
        states={
            AMOUNT: [MessageHandler(filters.TEXT & ~filters.COMMAND, get_amount)],
            PAYER: [MessageHandler(filters.TEXT & ~filters.COMMAND, get_payer)],
            RECIPIENT: [MessageHandler(filters.TEXT & ~filters.COMMAND, get_recipient)],
        },
        fallbacks=[CommandHandler('cancel', cancel)],
    )
    
    # Add handlers
    application.add_handler(CommandHandler('start', start))
    application.add_handler(CommandHandler('help', help_command))
    application.add_handler(conv_handler)
    application.add_handler(CallbackQueryHandler(button_callback))
    
    # Start bot
    print("🤖 Bot is running...")
    print("Press Ctrl+C to stop")
    application.run_polling(allowed_updates=Update.ALL_TYPES)


if __name__ == '__main__':
    main()