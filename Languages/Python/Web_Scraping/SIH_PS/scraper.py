import time
import json
import csv
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options
import pandas as pd

class TableOnlySIHScraper:
    def __init__(self):
        # Setup Chrome options
        chrome_options = Options()
        chrome_options.add_argument("--no-sandbox")
        chrome_options.add_argument("--disable-dev-shm-usage")
        chrome_options.add_argument("--disable-blink-features=AutomationControlled")
        chrome_options.add_experimental_option("excludeSwitches", ["enable-automation"])
        chrome_options.add_experimental_option('useAutomationExtension', False)
        # Uncomment the line below to run headless (without browser window)
        # chrome_options.add_argument("--headless")
        
        self.driver = webdriver.Chrome(options=chrome_options)
        self.driver.execute_script("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})")
        self.wait = WebDriverWait(self.driver, 15)
        self.problem_statements = []
    
    def setup_page(self):
        """Navigate to SIH website and setup the page as per workflow"""
        print("Navigating to SIH Problem Statements page...")
        self.driver.get("https://www.sih.gov.in/sih2025PS")
        
        # Wait for page to load
        time.sleep(3)
        
        print("Clicking on Category column twice to sort...")
        try:
            # Click on Category column twice
            category_header = self.wait.until(
                EC.element_to_be_clickable((By.XPATH, "//th[contains(text(), 'Category')]"))
            )
            category_header.click()
            time.sleep(1)
            category_header.click()  # Second click
            time.sleep(2)
        except Exception as e:
            print(f"Error clicking category: {e}")
        
        print("Setting page length to 100...")
        try:
            # Set page length to 100
            length_select = Select(self.driver.find_element(By.NAME, "dataTablePS_length"))
            length_select.select_by_value("100")
            time.sleep(3)  # Wait for table to reload
        except Exception as e:
            print(f"Error setting page length: {e}")
    
    def extract_table_data(self):
        """Extract PS Number and PS Statement directly from the table"""
        try:
            print("Extracting data from table...")
            
            # Wait for table to be fully loaded
            table = self.wait.until(
                EC.presence_of_element_located((By.ID, "dataTablePS"))
            )
            
            # Wait a bit more for all data to load
            time.sleep(2)
            
            # Get all rows from tbody
            rows = table.find_elements(By.XPATH, ".//tbody/tr")
            print(f"Found {len(rows)} rows in the table")
            
            # Process each row
            for i, row in enumerate(rows):
                try:
                    # Extract all cell data
                    cells = row.find_elements(By.TAG_NAME, "td")
                    
                    if len(cells) >= 7:  # Make sure we have all expected columns
                        # Extract data according to table structure:
                        # S.No. | Organization | Problem Statement Title | Category | PS Number | Submitted Ideas Count | Theme
                        
                        ps_data = {
                            "Row_Number": i + 1,
                            "S_No": cells[0].text.strip(),
                            "Organization": cells[1].text.strip(),
                            "PS_Statement": cells[2].text.strip(),  # Problem Statement Title
                            "Category": cells[3].text.strip(),
                            "PS_Number": cells[4].text.strip(),  # PS Number - this is what you wanted
                            "Submitted_Ideas_Count": cells[5].text.strip(),
                            "Theme": cells[6].text.strip()
                        }
                        
                        self.problem_statements.append(ps_data)
                        
                        # Print progress every 10 rows
                        if (i + 1) % 10 == 0:
                            print(f"Processed {i + 1} rows...")
                        
                        print(f"Row {i + 1}: PS Number: {ps_data['PS_Number']} | Title: {ps_data['PS_Statement'][:50]}...")
                    
                    else:
                        print(f"Row {i + 1} has insufficient columns ({len(cells)} found)")
                        
                except Exception as e:
                    print(f"Error processing row {i + 1}: {e}")
                    continue
            
            print(f"\n✓ Successfully extracted {len(self.problem_statements)} problem statements from table")
            
        except Exception as e:
            print(f"Error extracting table data: {e}")
    
    def save_data(self):
        """Save scraped data to files"""
        if not self.problem_statements:
            print("No data to save!")
            return
        
        print(f"\nSaving {len(self.problem_statements)} problem statements...")
        
        # Save as JSON
        with open('sih_ps_table_only.json', 'w', encoding='utf-8') as f:
            json.dump(self.problem_statements, f, indent=2, ensure_ascii=False)
        print("✓ Data saved as sih_ps_table_only.json")
        
        # Save as CSV
        df = pd.DataFrame(self.problem_statements)
        df.to_csv('sih_ps_table_only.csv', index=False, encoding='utf-8')
        print("✓ Data saved as sih_ps_table_only.csv")
        
        # Save as Excel
        try:
            df.to_excel('sih_ps_table_only.xlsx', index=False)
            print("✓ Data saved as sih_ps_table_only.xlsx")
        except Exception as e:
            print(f"Could not save Excel file: {e}")
        
        # Create a simplified version with just PS Number and Statement
        simple_data = [
            {
                "PS_Number": ps["PS_Number"],
                "PS_Statement": ps["PS_Statement"]
            }
            for ps in self.problem_statements
        ]
        
        # Save simplified version
        with open('sih_ps_simple_table.json', 'w', encoding='utf-8') as f:
            json.dump(simple_data, f, indent=2, ensure_ascii=False)
        print("✓ Simplified data saved as sih_ps_simple_table.json")
        
        df_simple = pd.DataFrame(simple_data)
        df_simple.to_csv('sih_ps_simple_table.csv', index=False, encoding='utf-8')
        print("✓ Simplified data saved as sih_ps_simple_table.csv")
        
        # Print summary
        self.print_summary()
    
    def print_summary(self):
        """Print summary of extracted data"""
        print(f"\n{'='*60}")
        print("EXTRACTION SUMMARY")
        print(f"{'='*60}")
        print(f"Total problem statements: {len(self.problem_statements)}")
        
        if self.problem_statements:
            # Count non-empty PS Numbers
            valid_ps_numbers = len([ps for ps in self.problem_statements if ps['PS_Number'].strip()])
            print(f"Valid PS Numbers: {valid_ps_numbers}")
            
            # Show unique categories
            categories = set(ps['Category'] for ps in self.problem_statements if ps['Category'].strip())
            print(f"Categories found: {len(categories)}")
            print(f"Categories: {', '.join(sorted(categories))}")
            
            # Show unique themes
            themes = set(ps['Theme'] for ps in self.problem_statements if ps['Theme'].strip())
            print(f"Themes found: {len(themes)}")
            
            print(f"\nFirst 5 entries:")
            print("-" * 60)
            for i, ps in enumerate(self.problem_statements[:5]):
                print(f"{i+1}. PS Number: {ps['PS_Number']} | Organization: {ps['Organization']}")
                print(f"   Title: {ps['PS_Statement'][:80]}...")
                print(f"   Category: {ps['Category']} | Theme: {ps['Theme']}")
                print()
    
    def close(self):
        """Close the browser"""
        self.driver.quit()
    
    def run(self):
        """Run the complete scraping process"""
        try:
            print("SIH Table-Only Scraper")
            print("Extracting PS Number and PS Statement directly from table")
            print("=" * 60)
            
            # Setup the page
            self.setup_page()
            
            # Extract all data from table (no popups needed!)
            self.extract_table_data()
            
            # Save the data
            self.save_data()
            
            print("\n" + "=" * 60)
            print("✓ Table scraping completed successfully!")
            print("Files created:")
            print("  - sih_ps_table_only.json (complete data)")
            print("  - sih_ps_table_only.csv (complete data)")
            print("  - sih_ps_table_only.xlsx (complete data)")
            print("  - sih_ps_simple_table.json (PS ID + Statement only)")
            print("  - sih_ps_simple_table.csv (PS ID + Statement only)")
            
        except Exception as e:
            print(f"Error during scraping: {e}")
        finally:
            self.close()

if __name__ == "__main__":
    print("SIH Table-Only Scraper")
    print("=" * 40)
    print("This scraper extracts data directly from the table without popups")
    print("Required packages: pip install selenium pandas openpyxl")
    print("Make sure ChromeDriver is installed and in PATH")
    print("\nStarting in 3 seconds...")
    time.sleep(3)
    
    scraper = TableOnlySIHScraper()
    scraper.run()