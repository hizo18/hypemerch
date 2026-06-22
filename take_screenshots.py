import os
import time
import subprocess
import urllib.request
import shutil

# Paths
WORKSPACE = r"c:\Pemrograman Web\hypemerch2"
APP_TSX = os.path.join(WORKSPACE, "src", "App.tsx")
APP_TSX_BAK = os.path.join(WORKSPACE, "src", "App.tsx.bak")
MSEDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
OUTPUT_DIR = os.path.join(WORKSPACE, "docs", "progress_images")

# Ensure output directory exists
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Replacements templates
DEFAULT_REPLACEMENTS = {
    "const [currentView, setView] = useState<string>('catalog');": "const [currentView, setView] = useState<string>('catalog');",
    "const [currentSubView, setSubView] = useState<string>('home');": "const [currentSubView, setSubView] = useState<string>('home');",
    "const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);": "const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);",
    "const [cart, setCart] = useState<CartItem[]>([]);": "const [cart, setCart] = useState<CartItem[]>([]);",
    "const [currentUser, setCurrentUser] = useState<User | null>(null);": "const [currentUser, setCurrentUser] = useState<User | null>(null);",
    "const savedCart = localStorage.getItem('hype_cart');": "const savedCart = localStorage.getItem('hype_cart');",
    "const savedUser = localStorage.getItem('hype_active_user');": "const savedUser = localStorage.getItem('hype_active_user');"
}

VIEWS = {
    "1_homepage": {
        "const [currentView, setView] = useState<string>('catalog');": "const [currentView, setView] = useState<string>('catalog');",
        "const [currentSubView, setSubView] = useState<string>('home');": "const [currentSubView, setSubView] = useState<string>('home');",
        "const savedUser = localStorage.getItem('hype_active_user');": "const savedUser = null;"
    },
    "2_catalog": {
        "const [currentView, setView] = useState<string>('catalog');": "const [currentView, setView] = useState<string>('catalog');",
        "const [currentSubView, setSubView] = useState<string>('home');": "const [currentSubView, setSubView] = useState<string>('all_catalog');",
        "const savedUser = localStorage.getItem('hype_active_user');": "const savedUser = null;"
    },
    "3_detail": {
        "const [currentView, setView] = useState<string>('catalog');": "const [currentView, setView] = useState<string>('detail');",
        "const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);": "const [selectedProduct, setSelectedProduct] = useState<Product | null>(SEED_PRODUCTS[0]);",
        "const savedUser = localStorage.getItem('hype_active_user');": "const savedUser = null;"
    },
    "4_cart": {
        "const [currentView, setView] = useState<string>('catalog');": "const [currentView, setView] = useState<string>('cart');",
        "const [cart, setCart] = useState<CartItem[]>([]);": "const [cart, setCart] = useState<CartItem[]>([{ id: SEED_PRODUCTS[0].id + '-M', product: SEED_PRODUCTS[0], quantity: 2, selectedSize: 'M' }, { id: SEED_PRODUCTS[1].id + '-L', product: SEED_PRODUCTS[1], quantity: 1, selectedSize: 'L' }]);",
        "const savedCart = localStorage.getItem('hype_cart');": "const savedCart = null;",
        "const savedUser = localStorage.getItem('hype_active_user');": "const savedUser = null;"
    },
    "5_checkout": {
        "const [currentView, setView] = useState<string>('catalog');": "const [currentView, setView] = useState<string>('checkout');",
        "const [cart, setCart] = useState<CartItem[]>([]);": "const [cart, setCart] = useState<CartItem[]>([{ id: SEED_PRODUCTS[0].id + '-M', product: SEED_PRODUCTS[0], quantity: 2, selectedSize: 'M' }]);",
        "const savedCart = localStorage.getItem('hype_cart');": "const savedCart = null;",
        "const savedUser = localStorage.getItem('hype_active_user');": "const savedUser = null;"
    },
    "6_account": {
        "const [currentView, setView] = useState<string>('catalog');": "const [currentView, setView] = useState<string>('account');",
        "const [currentSubView, setSubView] = useState<string>('home');": "const [currentSubView, setSubView] = useState<string>('dashboard');",
        "const [currentUser, setCurrentUser] = useState<User | null>(null);": "const [currentUser, setCurrentUser] = useState<User | null>({ email: 'hakamfahmi6@gmail.com', name: 'Fahmi Hakam', phone: '081234567890', address: 'Jl. Malioboro No. 88, Gedongtengen, Yogyakarta 55213', isAdmin: false });",
        "const savedUser = localStorage.getItem('hype_active_user');": "const savedUser = null;"
    },
    "7_support": {
        "const [currentView, setView] = useState<string>('catalog');": "const [currentView, setView] = useState<string>('support');",
        "const [currentSubView, setSubView] = useState<string>('home');": "const [currentSubView, setSubView] = useState<string>('faq_catalog');",
        "const savedUser = localStorage.getItem('hype_active_user');": "const savedUser = null;"
    },
    "8_admin": {
        "const [currentView, setView] = useState<string>('catalog');": "const [currentView, setView] = useState<string>('admin');",
        "const [currentSubView, setSubView] = useState<string>('home');": "const [currentSubView, setSubView] = useState<string>('overview');",
        "const [currentUser, setCurrentUser] = useState<User | null>(null);": "const [currentUser, setCurrentUser] = useState<User | null>({ email: 'hakamfahmi6@gmail.com', name: 'Fahmi Hakam', phone: '081234567890', address: 'Jl. Malioboro No. 88, Gedongtengen, Yogyakarta 55213', isAdmin: true });",
        "const savedUser = localStorage.getItem('hype_active_user');": "const savedUser = null;"
    },
    "9_api_products": {
        "const [currentView, setView] = useState<string>('catalog');": "const [currentView, setView] = useState<string>('api_products');",
        "const savedUser = localStorage.getItem('hype_active_user');": "const savedUser = null;"
    }
}

def apply_replacements(replacements):
    # Read backup
    with open(APP_TSX_BAK, "r", encoding="utf-8") as f:
        content = f.read()
    
    # Apply replacements
    for target, replacement in replacements.items():
        if target not in content:
            print(f"Warning: Target '{target}' not found in App.tsx!")
        content = content.replace(target, replacement)
        
    # Write back
    with open(APP_TSX, "w", encoding="utf-8") as f:
        f.write(content)
    print("Applied state replacements.")

def wait_for_server(url, timeout=30):
    start_time = time.time()
    while time.time() - start_time < timeout:
        try:
            with urllib.request.urlopen(url) as response:
                if response.status == 200:
                    print(f"Server {url} is ready!")
                    return True
        except Exception:
            pass
        time.sleep(0.5)
    print(f"Server {url} did not respond within {timeout} seconds.")
    return False

def main():
    # 1. Backup App.tsx
    if not os.path.exists(APP_TSX_BAK):
        shutil.copy2(APP_TSX, APP_TSX_BAK)
        print("Backed up App.tsx")
    else:
        print("Backup already exists.")

    server_process = None
    try:
        # 2. Start Vite server in background
        print("Starting Vite server...")
        server_process = subprocess.Popen(
            ["cmd.exe", "/c", "npm", "run", "dev"],
            cwd=WORKSPACE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        
        # Wait for server
        if not wait_for_server("http://localhost:3000"):
            print("Failed to start server. Exiting.")
            return

        # 3. Take screenshots for each view
        for view_name, replacements in VIEWS.items():
            print(f"\n--- Processing view: {view_name} ---")
            
            # Combine default replacements and view replacements
            full_replacements = DEFAULT_REPLACEMENTS.copy()
            full_replacements.update(replacements)
            
            apply_replacements(full_replacements)
            
            # Wait for hot-reload
            time.sleep(2.0)
            
            # Take screenshot
            screenshot_path = os.path.join(OUTPUT_DIR, f"{view_name}.png")
            print(f"Taking screenshot to: {screenshot_path}")
            
            edge_cmd = [
                MSEDGE,
                "--headless",
                "--disable-gpu",
                f"--screenshot={screenshot_path}",
                "--window-size=1280,800",
                "--hide-scrollbars",
                "http://localhost:3000"
            ]
            
            # Run Edge headless
            subprocess.run(edge_cmd, capture_output=True)
            print(f"Screenshot taken for {view_name}")
            
    finally:
        # Kill server
        if server_process:
            print("Stopping Vite server...")
            # On Windows, taskkill is more reliable for tree killing
            subprocess.run(["taskkill", "/f", "/t", "/pid", str(server_process.pid)], capture_output=True)
        
        # Restore App.tsx
        if os.path.exists(APP_TSX_BAK):
            shutil.copy2(APP_TSX_BAK, APP_TSX)
            os.remove(APP_TSX_BAK)
            print("Restored App.tsx from backup.")

if __name__ == "__main__":
    main()
