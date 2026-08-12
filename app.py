from flask import Flask, request, jsonify, session, render_template
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv
from cryptography.fernet import Fernet

import os
import string
import secrets


# =========================================================
# LOAD ENVIRONMENT
# =========================================================

load_dotenv()


# =========================================================
# FLASK
# =========================================================

app = Flask(__name__)

app.config["SECRET_KEY"] = os.getenv("SECRET_KEY")

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///vault.db"

app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)


# =========================================================
# ENCRYPTION
# =========================================================

encryption_key = os.getenv("ENCRYPTION_KEY")

if not encryption_key:
    raise RuntimeError(
        "ENCRYPTION_KEY is missing from .env"
    )

cipher = Fernet(
    encryption_key.encode()
)


# =========================================================
# ADMIN CREDENTIALS
# =========================================================

ADMIN_USERNAME = os.getenv(
    "ADMIN_USERNAME"
)

ADMIN_PASSWORD = os.getenv(
    "ADMIN_PASSWORD"
)


# =========================================================
# USER TABLE
# =========================================================

class User(db.Model):

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    username = db.Column(
        db.String(80),
        unique=True,
        nullable=False
    )

    email = db.Column(
        db.String(120),
        unique=True,
        nullable=False
    )

    password_hash = db.Column(
        db.String(255),
        nullable=False
    )


# =========================================================
# SAVED PASSWORD TABLE
# =========================================================

class SavedPassword(db.Model):

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("user.id"),
        nullable=False
    )

    website = db.Column(
        db.String(150),
        nullable=False
    )

    account = db.Column(
        db.String(150),
        nullable=False
    )

    encrypted_password = db.Column(
        db.Text,
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        server_default=db.func.now()
    )


# =========================================================
# HOME
# =========================================================

@app.route("/")
def home():

    return render_template(
        "index.html"
    )


# =========================================================
# REGISTER
# =========================================================

@app.route(
    "/register",
    methods=["POST"]
)
def register():

    data = request.get_json() or {}

    username = data.get(
        "username",
        ""
    ).strip()

    email = data.get(
        "email",
        ""
    ).strip()

    password = data.get(
        "password",
        ""
    )


    if not username or not email or not password:

        return jsonify({
            "success": False,
            "message":
                "All fields are required."
        })


    if len(password) < 8:

        return jsonify({
            "success": False,
            "message":
                "Password must contain at least 8 characters."
        })


    existing_username = User.query.filter_by(
        username=username
    ).first()


    if existing_username:

        return jsonify({
            "success": False,
            "message":
                "Username already exists."
        })


    existing_email = User.query.filter_by(
        email=email
    ).first()


    if existing_email:

        return jsonify({
            "success": False,
            "message":
                "Email already exists."
        })


    password_hash = generate_password_hash(
        password
    )


    user = User(
        username=username,
        email=email,
        password_hash=password_hash
    )


    db.session.add(user)

    db.session.commit()


    return jsonify({
        "success": True,
        "message":
            "Account created successfully!"
    })


# =========================================================
# USER LOGIN
# =========================================================

@app.route(
    "/login",
    methods=["POST"]
)
def login():

    data = request.get_json() or {}

    username = data.get(
        "username",
        ""
    ).strip()

    password = data.get(
        "password",
        ""
    )


    if not username or not password:

        return jsonify({
            "success": False,
            "message":
                "Username and password are required."
        })


    user = User.query.filter_by(
        username=username
    ).first()


    if not user:

        return jsonify({
            "success": False,
            "message":
                "Invalid username or password."
        })


    if not check_password_hash(
        user.password_hash,
        password
    ):

        return jsonify({
            "success": False,
            "message":
                "Invalid username or password."
        })


    session.clear()

    session["user_id"] = user.id

    session["username"] = user.username

    session["role"] = "user"


    return jsonify({
        "success": True,
        "message":
            "Login successful!",
        "username":
            user.username
    })


# =========================================================
# CHECK USER LOGIN
# =========================================================

@app.route("/check-login")
def check_login():

    if (
        "user_id" in session
        and session.get("role") == "user"
    ):

        return jsonify({
            "logged_in": True,
            "username":
                session["username"]
        })


    return jsonify({
        "logged_in": False
    })


# =========================================================
# USER LOGOUT
# =========================================================

@app.route("/logout")
def logout():

    session.clear()

    return jsonify({
        "success": True,
        "message":
            "Logged out successfully."
    })


# =========================================================
# ADMIN LOGIN
# =========================================================

@app.route(
    "/admin-login",
    methods=["POST"]
)
def admin_login():

    data = request.get_json() or {}

    username = data.get(
        "username",
        ""
    ).strip()

    password = data.get(
        "password",
        ""
    )


    if not ADMIN_USERNAME or not ADMIN_PASSWORD:

        return jsonify({
            "success": False,
            "message":
                "Admin credentials are not configured."
        }), 500


    if (
        username != ADMIN_USERNAME
        or password != ADMIN_PASSWORD
    ):

        return jsonify({
            "success": False,
            "message":
                "Invalid admin credentials."
        }), 401


    session.clear()

    session["admin"] = True

    session["role"] = "admin"

    session["admin_username"] = username


    return jsonify({
        "success": True,
        "message":
            "Admin login successful."
    })


# =========================================================
# ADMIN CHECK
# =========================================================

@app.route("/admin/check")
def admin_check():

    if (
        session.get("admin") is True
        and session.get("role") == "admin"
    ):

        return jsonify({
            "success": True,
            "admin": True
        })


    return jsonify({
        "success": False,
        "admin": False
    }), 401


# =========================================================
# ADMIN LOGOUT
# =========================================================

@app.route("/admin/logout")
def admin_logout():

    session.clear()

    return jsonify({
        "success": True,
        "message":
            "Admin logged out."
    })


# =========================================================
# GENERATE PASSWORD
# =========================================================

@app.route("/generate", methods=["POST"])
def generate_password():

    if (
        "user_id" not in session
        or session.get("role") != "user"
    ):
        return jsonify({
            "success": False,
            "message": "Please login first."
        }), 401


    data = request.get_json() or {}


    # -----------------------------------------------------
    # INPUTS
    # -----------------------------------------------------

    try:
        length = int(
            data.get("length", 16)
        )
    except (TypeError, ValueError):
        return jsonify({
            "success": False,
            "message": "Invalid password length."
        })


    custom_word = str(
        data.get("custom_word", "")
    ).strip()


    use_uppercase = bool(
        data.get("uppercase", True)
    )

    use_lowercase = bool(
        data.get("lowercase", True)
    )

    use_numbers = bool(
        data.get("numbers", True)
    )

    use_symbols = bool(
        data.get("symbols", True)
    )


    # -----------------------------------------------------
    # LENGTH CHECK
    # -----------------------------------------------------

    if length < 8:
        return jsonify({
            "success": False,
            "message": "Password length must be at least 8."
        })


    if length > 64:
        return jsonify({
            "success": False,
            "message": "Password length cannot exceed 64."
        })


    # -----------------------------------------------------
    # CHARACTER SETS
    # -----------------------------------------------------

    lowercase = string.ascii_lowercase

    uppercase = string.ascii_uppercase

    numbers = string.digits

    symbols = "!@#$%^&*()-_=+[]{}"


    characters = ""


    if use_lowercase:
        characters += lowercase

    if use_uppercase:
        characters += uppercase

    if use_numbers:
        characters += numbers

    if use_symbols:
        characters += symbols


    if not characters:
        return jsonify({
            "success": False,
            "message":
                "Select at least one character type."
        })


    # -----------------------------------------------------
    # CLEAN CUSTOM WORD
    # -----------------------------------------------------

    custom_word = "".join(
        char for char in custom_word
        if char.isalnum()
    )


    # If name is longer than password length,
    # use only the required portion.

    if custom_word:

        if len(custom_word) >= length:

            custom_word = custom_word[:length]


    # -----------------------------------------------------
    # START PASSWORD WITH CUSTOM WORD
    # -----------------------------------------------------

    password_chars = list(custom_word)


    # -----------------------------------------------------
    # GUARANTEE SELECTED CHARACTER TYPES
    # -----------------------------------------------------

    required = []


    if use_lowercase:
        required.append(
            secrets.choice(lowercase)
        )


    if use_uppercase:
        required.append(
            secrets.choice(uppercase)
        )


    if use_numbers:
        required.append(
            secrets.choice(numbers)
        )


    if use_symbols:
        required.append(
            secrets.choice(symbols)
        )


    # -----------------------------------------------------
    # FILL REMAINING SPACE
    # -----------------------------------------------------

    remaining = (
        length
        - len(password_chars)
        - len(required)
    )


    if remaining < 0:

        # If custom word is very long,
        # keep password at requested length.

        password_chars = password_chars[
            :length - len(required)
        ]

        remaining = 0


    for _ in range(remaining):

        password_chars.append(
            secrets.choice(characters)
        )


    # Add required characters

    password_chars.extend(required)


    # -----------------------------------------------------
    # SHUFFLE ONLY IF NO CUSTOM WORD
    # -----------------------------------------------------

    # When a custom word is provided, keep the word
    # together so the user can clearly recognize it.

    if custom_word:

        name_part = custom_word

        other_chars = password_chars[
            len(custom_word):
        ]

        secrets.SystemRandom().shuffle(
            other_chars
        )

        password = (
            name_part
            + "".join(other_chars)
        )

    else:

        secrets.SystemRandom().shuffle(
            password_chars
        )

        password = "".join(
            password_chars
        )


    # -----------------------------------------------------
    # FINAL SAFETY CHECK
    # -----------------------------------------------------

    password = password[:length]


    return jsonify({

        "success": True,

        "password": password

    })

    # Clean custom word

    clean_word = "".join(
        character
        for character in custom_word
        if character.isalnum()
    )


    # Add custom word if supplied

    if clean_word:

        if len(clean_word) >= length:

            # Keep generated password at requested length

            clean_word = clean_word[
                :max(1, length - 4)
            ]


        for character in clean_word:

            if len(required) < length:

                required.append(
                    character
                )


    if len(required) > length:

        required = required[
            :length
        ]


    # Fill remaining characters

    while len(required) < length:

        required.append(
            secrets.choice(
                characters
            )
        )


    # Secure shuffle

    secrets.SystemRandom().shuffle(
        required
    )


    password = "".join(
        required
    )


    return jsonify({
        "success": True,
        "password":
            password
    })


# =========================================================
# SAVE PASSWORD
# =========================================================

@app.route(
    "/save-password",
    methods=["POST"]
)
def save_password():

    if (
        "user_id" not in session
        or session.get("role") != "user"
    ):

        return jsonify({
            "success": False,
            "message":
                "Please login first."
        }), 401


    data = request.get_json() or {}


    website = data.get(
        "website",
        ""
    ).strip()

    account = data.get(
        "account",
        ""
    ).strip()

    password = data.get(
        "password",
        ""
    )


    if not website or not account or not password:

        return jsonify({
            "success": False,
            "message":
                "All fields are required."
        })


    encrypted_password = cipher.encrypt(
        password.encode()
    ).decode()


    saved_password = SavedPassword(
        user_id=session["user_id"],
        website=website,
        account=account,
        encrypted_password=
            encrypted_password
    )


    db.session.add(
        saved_password
    )

    db.session.commit()


    return jsonify({
        "success": True,
        "message":
            "Password saved successfully!"
    })


# =========================================================
# USER'S OWN PASSWORDS
# =========================================================

@app.route("/my-passwords")
def my_passwords():

    if (
        "user_id" not in session
        or session.get("role") != "user"
    ):

        return jsonify({
            "success": False,
            "message":
                "Please login first."
        }), 401


    passwords = SavedPassword.query.filter_by(
        user_id=session["user_id"]
    ).all()


    result = []


    for item in passwords:

        decrypted_password = cipher.decrypt(
            item.encrypted_password.encode()
        ).decode()


        result.append({

            "id":
                item.id,

            "website":
                item.website,

            "account":
                item.account,

            "password":
                decrypted_password,

            "created_at": (
                item.created_at.strftime(
                    "%Y-%m-%d %H:%M"
                )
                if item.created_at
                else ""
            )
        })


    return jsonify({
        "success": True,
        "passwords":
            result
    })


# =========================================================
# ADMIN - ALL USERS
# =========================================================

@app.route("/admin/users")
def admin_users():

    if (
        session.get("admin") is not True
        or session.get("role") != "admin"
    ):

        return jsonify({
            "success": False,
            "message":
                "Admin access required."
        }), 403


    users = User.query.order_by(
        User.id
    ).all()


    result = []


    for user in users:

        password_count = SavedPassword.query.filter_by(
            user_id=user.id
        ).count()


        result.append({

            "id":
                user.id,

            "username":
                user.username,

            "email":
                user.email,

            "password_count":
                password_count
        })


    return jsonify({

        "success": True,

        "users":
            result
    })


# =========================================================
# ADMIN - USER PASSWORDS
# =========================================================

@app.route(
    "/admin/user/<int:user_id>/passwords"
)
def admin_user_passwords(user_id):

    if (
        session.get("admin") is not True
        or session.get("role") != "admin"
    ):

        return jsonify({
            "success": False,
            "message":
                "Admin access required."
        }), 403


    user = User.query.get(
        user_id
    )


    if not user:

        return jsonify({
            "success": False,
            "message":
                "User not found."
        }), 404


    passwords = SavedPassword.query.filter_by(
        user_id=user.id
    ).all()


    result = []


    for item in passwords:

        decrypted_password = cipher.decrypt(
            item.encrypted_password.encode()
        ).decode()


        result.append({

            "id":
                item.id,

            "website":
                item.website,

            "account":
                item.account,

            "password":
                decrypted_password,

            "created_at": (
                item.created_at.strftime(
                    "%Y-%m-%d %H:%M"
                )
                if item.created_at
                else ""
            )
        })


    return jsonify({

        "success": True,

        "username":
            user.username,

        "email":
            user.email,

        "passwords":
            result
    })
# =========================================================
# ADMIN PAGE
# =========================================================

@app.route("/admin")
def admin_page():

    return render_template("admin.html")

# =========================================================
# CREATE DATABASE
# =========================================================

with app.app_context():

    db.create_all()


# =========================================================
# RUN
# =========================================================

if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5000)),
        debug=False
    )