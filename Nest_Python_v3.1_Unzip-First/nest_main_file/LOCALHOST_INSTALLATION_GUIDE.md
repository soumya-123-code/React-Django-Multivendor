# Installation and Setup Guide for NestMart Project

## Installation Commands Executed (in order):

1. ✅ **Check Python version**:
```powershell
python --version
```

2. ✅ **Create virtual environment**:
```powershell
python -m venv venv
```

3. ✅ **Activate virtual environment**:
```powershell
.\venv\Scripts\activate
```

4. ✅ **Upgrade pip**:
```powershell
python -m pip install --upgrade pip
```

5. ✅ **Install dependencies**:
```powershell
python -m pip install -r requirements.txt
```

6. ✅ **Run database migrations**:
```powershell
python manage.py migrate
```

7. ✅ **Start development server**:
```powershell
python manage.py runserver
```

## How to Use:

### Activate Virtual Environment (if not already activated):
```powershell
.\venv\Scripts\activate
```

### Run Development Server:
```powershell
python manage.py runserver
```

### Access the Application:
- **URL**: http://127.0.0.1:8000/
- **Admin Panel**: http://127.0.0.1:8000/admin/

### Other Useful Commands:

#### Create Superuser (if needed):
```powershell
python manage.py createsuperuser
```

#### Collect Static Files (for production):
```powershell
python manage.py collectstatic
```

#### Run Migrations (if there are changes):
```powershell
python manage.py migrate
```

#### Create Migrations (when changing models):
```powershell
python manage.py makemigrations
```

## Technical Information:

- **Framework**: Django 3.2.14
- **Database**: SQLite (db.sqlite3)
- **Python Version**: 3.12.4
- **Development Server**: http://127.0.0.1:8000

## Important Notes:

- Virtual environment is located in the `venv/` directory
- Database file: `db.sqlite3`
- Static files: `static/`
- Media files: `media/`
- Make sure to activate the virtual environment before running Django commands

## Stop Server:

Press `Ctrl + C` in the terminal running the server to stop it.
