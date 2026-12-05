import requests
from bs4 import BeautifulSoup
import json
import time
import csv
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import Select
from selenium.webdriver.common.action_chains import ActionChains
from selenium.common.exceptions import TimeoutException, NoSuchElementException, ElementNotInteractableException, ElementClickInterceptedException
import pandas as pd
import logging
import re

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class CompleteSIHScraper:
    def __init__(self, headless=True, detailed_scraping=True):
        self.base_url = "https://www.sih.gov.in/sih2025PS"
        self.problems = []
        self.headless = headless
        self.detailed_scraping = detailed_scraping
        self.setup_driver_options()
    
    def setup_driver_options(self):
        """Setup Chrome driver options"""
        self.chrome_options = Options()
        if self.headless:
            self.chrome_options.add_argument('--headless')
        self.chrome_options.add_argument('--no-sandbox')
        self.chrome_options.add_argument('--disable-dev-shm-usage')
        self.chrome_options.add_argument('--disable-gpu')
        self.chrome_options.add_argument('--window-size=1920,1080')
        self.chrome_options.add_argument('--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36')
        self.chrome_options.add_argument('--disable-blink-features=AutomationControlled')
        self.chrome_options.add_experimental_option("excludeSwitches", ["enable-automation"])
        self.chrome_options.add_experimental_option('useAutomationExtension', False)
    
    def create_driver(self):
        """Create a new webdriver instance"""
        driver = webdriver.Chrome(options=self.chrome_options)
        driver.execute_script("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})")
        return driver
    
    def scrape_all_problems_complete(self):
        """Complete scraping with detailed modal information"""
        logger.info("Starting complete SIH Problem Statement scraping with modal data...")
        
        driver = self.create_driver()
        try:
            # Load the main page
            driver.get(self.base_url)
            logger.info(f"Loaded main page: {self.base_url}")
            
            # Wait for page to load
            time.sleep(5)
            
            # Try to maximize entries shown
            self.maximize_table_entries(driver)
            
            # Get basic table data first
            self.extract_table_data(driver)
            
            if self.detailed_scraping and self.problems:
                # Now get detailed information for each problem
                self.extract_detailed_modal_data(driver)
            
        except Exception as e:
            logger.error(f"Error during scraping: {e}")
        finally:
            driver.quit()
        
        return self.problems
    
    def maximize_table_entries(self, driver):
        """Try to show maximum entries in the table"""
        try:
            time.sleep(3)
            
            length_selectors = [
                "select[name='dataTablePS_length']",
                ".dataTables_length select",
                "select[aria-controls='dataTablePS']"
            ]
            
            for selector in length_selectors:
                try:
                    select_element = driver.find_element(By.CSS_SELECTOR, selector)
                    select = Select(select_element)
                    
                    options = [option.get_attribute('value') for option in select.options]
                    logger.info(f"Available page size options: {options}")
                    
                    if '-1' in options:
                        select.select_by_value('-1')
                        logger.info("Selected 'Show All' entries")
                    elif '100' in options:
                        select.select_by_value('100')
                        logger.info("Selected 100 entries per page")
                    
                    time.sleep(5)  # Wait for table to reload
                    return
                    
                except (NoSuchElementException, Exception):
                    continue
            
        except Exception as e:
            logger.warning(f"Error maximizing table entries: {e}")
    
    def extract_table_data(self, driver):
        """Extract basic data from the main table"""
        try:
            wait = WebDriverWait(driver, 20)
            
            # Find the table
            table_selectors = [
                "#dataTablePS tbody tr",
                ".dataTable tbody tr",
                "table tbody tr"
            ]
            
            rows = []
            for selector in table_selectors:
                try:
                    rows = driver.find_elements(By.CSS_SELECTOR, selector)
                    if rows:
                        logger.info(f"Found {len(rows)} rows using selector: {selector}")
                        break
                except:
                    continue
            
            if not rows:
                logger.error("No table rows found")
                return
            
            # Extract data from each row
            for i, row in enumerate(rows):
                try:
                    problem_data = self.extract_basic_row_data(row, i + 1, driver)
                    if problem_data and problem_data.get('title'):
                        self.problems.append(problem_data)
                        logger.info(f"✓ Basic data {len(self.problems)}: {problem_data.get('psNumber', 'N/A')} - {problem_data.get('title', 'N/A')[:50]}...")
                except Exception as e:
                    logger.warning(f"Skipping row {i + 1}: {e}")
                    continue
            
            logger.info(f"Extracted basic data for {len(self.problems)} problems")
            
        except Exception as e:
            logger.error(f"Error extracting table data: {e}")
    
    def extract_basic_row_data(self, row, index, driver):
        """Extract basic data from a table row and store clickable element info"""
        try:
            cells = row.find_elements(By.TAG_NAME, "td")
            
            if len(cells) < 6:
                return None
            
            # Find clickable elements in the title column (usually column 2)
            title_cell = cells[2] if len(cells) > 2 else cells[1]
            clickable_elements = []
            
            # Look for different types of clickable elements
            click_selectors = [
                "a[href*='#']",
                "a[onclick]",
                "[data-toggle='modal']",
                "[onclick*='modal']",
                "a",
                "button"
            ]
            
            for selector in click_selectors:
                try:
                    elements = title_cell.find_elements(By.CSS_SELECTOR, selector)
                    clickable_elements.extend(elements)
                except:
                    continue
            
            problem_data = {
                "sno": index,
                "organization": self.safe_text_extract(cells[1]) if len(cells) > 1 else "",
                "title": self.safe_text_extract(cells[2]) if len(cells) > 2 else "",
                "category": self.safe_text_extract(cells[3]) if len(cells) > 3 else "",
                "psNumber": self.safe_text_extract(cells[4]) if len(cells) > 4 else f"SIH2025_{index:03d}",
                "submittedIdeas": self.safe_int_convert(self.safe_text_extract(cells[5])) if len(cells) > 5 else 0,
                "theme": self.safe_text_extract(cells[6]) if len(cells) > 6 else "",
                "row_element": row,  # Store reference to row for clicking
                "clickable_elements": clickable_elements,
                "detailed_data": {}
            }
            
            return self.clean_problem_data(problem_data)
            
        except Exception as e:
            logger.warning(f"Error extracting basic row data: {e}")
            return None
    
    def extract_detailed_modal_data(self, driver):
        """Extract detailed data from modal popups for each problem"""
        logger.info("Starting detailed modal data extraction...")
        
        total_problems = len(self.problems)
        successful_extractions = 0
        
        for i, problem in enumerate(self.problems):
            try:
                logger.info(f"Getting details for problem {i + 1}/{total_problems}: {problem.get('psNumber', 'N/A')}")
                
                # Try to click and extract detailed data
                detailed_data = self.click_and_extract_modal(driver, problem)
                if detailed_data:
                    problem['detailed_data'] = detailed_data
                    successful_extractions += 1
                    logger.info(f"✓ Successfully extracted detailed data for {problem.get('psNumber', 'N/A')}")
                else:
                    logger.warning(f"⚠ Could not extract detailed data for {problem.get('psNumber', 'N/A')}")
                
                # Small delay between clicks
                time.sleep(2)
                
            except Exception as e:
                logger.error(f"Error getting details for problem {i + 1}: {e}")
                continue
        
        logger.info(f"Successfully extracted detailed data for {successful_extractions}/{total_problems} problems")
    
    def click_and_extract_modal(self, driver, problem):
        """Click on a problem and extract modal data"""
        try:
            # First try to scroll to the element
            row = problem.get('row_element')
            if row:
                driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", row)
                time.sleep(1)
            
            # Try different clicking strategies
            clicked = False
            clickable_elements = problem.get('clickable_elements', [])
            
            # Strategy 1: Click on stored clickable elements
            for element in clickable_elements:
                try:
                    if self.click_element_safely(driver, element):
                        clicked = True
                        break
                except:
                    continue
            
            # Strategy 2: Find and click title link in the row
            if not clicked and row:
                try:
                    title_link = row.find_element(By.CSS_SELECTOR, "td:nth-child(3) a")
                    if self.click_element_safely(driver, title_link):
                        clicked = True
                except:
                    pass
            
            # Strategy 3: Click anywhere in the title cell
            if not clicked and row:
                try:
                    title_cell = row.find_element(By.CSS_SELECTOR, "td:nth-child(3)")
                    if self.click_element_safely(driver, title_cell):
                        clicked = True
                except:
                    pass
            
            if not clicked:
                logger.warning(f"Could not click on problem {problem.get('psNumber', 'N/A')}")
                return None
            
            # Wait for modal to appear and extract data
            detailed_data = self.extract_modal_content(driver)
            
            # Close the modal
            self.close_modal_safely(driver)
            
            return detailed_data
            
        except Exception as e:
            logger.error(f"Error in click_and_extract_modal: {e}")
            return None
    
    def click_element_safely(self, driver, element):
        """Safely click an element using multiple strategies"""
        try:
            # Strategy 1: Regular click
            element.click()
            time.sleep(2)
            return True
        except:
            try:
                # Strategy 2: JavaScript click
                driver.execute_script("arguments[0].click();", element)
                time.sleep(2)
                return True
            except:
                try:
                    # Strategy 3: Action chains
                    actions = ActionChains(driver)
                    actions.move_to_element(element).click().perform()
                    time.sleep(2)
                    return True
                except:
                    return False
    
    def extract_modal_content(self, driver):
        """Extract content from the modal using the specific structure you provided"""
        detailed_data = {}
        
        try:
            # Wait for modal to appear
            wait = WebDriverWait(driver, 10)
            
            # Look for the specific table structure you showed
            modal_selectors = [
                "#settings",
                "table#settings",
                ".modal table",
                ".modal-content table",
                "table.table-bordered"
            ]
            
            modal_table = None
            for selector in modal_selectors:
                try:
                    modal_table = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, selector)))
                    logger.debug(f"Found modal table using selector: {selector}")
                    break
                except TimeoutException:
                    continue
            
            if not modal_table:
                logger.warning("Could not find modal table")
                return detailed_data
            
            # Extract data from the table rows
            rows = modal_table.find_elements(By.TAG_NAME, "tr")
            
            for row in rows:
                try:
                    th = row.find_element(By.TAG_NAME, "th")
                    td = row.find_element(By.TAG_NAME, "td")
                    
                    field_name = th.text.strip().lower()
                    field_value = self.extract_field_value(td)
                    
                    # Map the fields to our structure
                    if "problem statement id" in field_name:
                        detailed_data['problemStatementId'] = field_value
                    elif "problem statement title" in field_name:
                        detailed_data['problemStatementTitle'] = field_value
                    elif "description" in field_name:
                        detailed_data['description'] = field_value
                    elif "organization" in field_name:
                        detailed_data['organization'] = field_value
                    elif "department" in field_name:
                        detailed_data['department'] = field_value
                    elif "category" in field_name:
                        detailed_data['category'] = field_value
                    elif "theme" in field_name:
                        detailed_data['theme'] = field_value
                    elif "youtube" in field_name:
                        detailed_data['youtubeLink'] = self.extract_link(td)
                    elif "dataset" in field_name:
                        detailed_data['datasetLink'] = self.extract_link(td)
                    elif "contact" in field_name:
                        detailed_data['contactInfo'] = self.extract_link(td)
                    
                except Exception as e:
                    logger.debug(f"Error extracting row data: {e}")
                    continue
            
            logger.debug(f"Extracted modal data: {list(detailed_data.keys())}")
            return detailed_data
            
        except Exception as e:
            logger.warning(f"Error extracting modal content: {e}")
            return detailed_data
    
    def extract_field_value(self, td_element):
        """Extract text value from td element, handling nested divs"""
        try:
            # Look for div with style-2 class first
            div_element = td_element.find_element(By.CSS_SELECTOR, "div.style-2")
            return div_element.text.strip()
        except NoSuchElementException:
            # Fallback to direct text
            return td_element.text.strip()
    
    def extract_link(self, td_element):
        """Extract link from td element"""
        try:
            link_element = td_element.find_element(By.TAG_NAME, "a")
            href = link_element.get_attribute("href")
            text = link_element.text.strip()
            return {"url": href, "text": text} if href and href.strip() else ""
        except NoSuchElementException:
            return ""
    
    def close_modal_safely(self, driver):
        """Safely close the modal using multiple strategies"""
        try:
            # Strategy 1: Look for close button
            close_selectors = [
                ".modal .close",
                ".modal-header .close",
                "[data-dismiss='modal']",
                ".modal .btn-close",
                "button.close"
            ]
            
            for selector in close_selectors:
                try:
                    close_button = driver.find_element(By.CSS_SELECTOR, selector)
                    self.click_element_safely(driver, close_button)
                    time.sleep(1)
                    return
                except:
                    continue
            
            # Strategy 2: Press Escape key
            from selenium.webdriver.common.keys import Keys
            driver.find_element(By.TAG_NAME, "body").send_keys(Keys.ESCAPE)
            time.sleep(1)
            
            # Strategy 3: Click outside modal (on backdrop)
            try:
                backdrop = driver.find_element(By.CSS_SELECTOR, ".modal-backdrop")
                backdrop.click()
                time.sleep(1)
            except:
                pass
                
        except Exception as e:
            logger.debug(f"Could not close modal cleanly: {e}")
    
    def safe_text_extract(self, element):
        """Safely extract text from an element"""
        try:
            text = element.text.strip()
            return text if text else ""
        except:
            return ""
    
    def safe_int_convert(self, value):
        """Safely convert string to integer"""
        try:
            numeric_value = ''.join(c for c in str(value) if c.isdigit())
            return int(numeric_value) if numeric_value else 0
        except:
            return 0
    
    def clean_problem_data(self, problem_data):
        """Clean and validate problem data"""
        try:
            # Clean strings
            for key, value in problem_data.items():
                if isinstance(value, str):
                    problem_data[key] = value.strip().replace('\n', ' ').replace('\t', ' ')
                    problem_data[key] = ' '.join(problem_data[key].split())
            
            return problem_data
            
        except Exception as e:
            logger.warning(f"Error cleaning problem data: {e}")
            return problem_data
    
    def save_to_json(self, filename="sih_problems_complete.json"):
        """Save scraped data to JSON file"""
        try:
            # Clean data before saving (remove selenium elements)
            clean_data = []
            for problem in self.problems:
                clean_problem = {}
                for key, value in problem.items():
                    if key not in ['row_element', 'clickable_elements']:  # Skip selenium elements
                        clean_problem[key] = value
                clean_data.append(clean_problem)
            
            with open(filename, 'w', encoding='utf-8') as f:
                json.dump(clean_data, f, indent=2, ensure_ascii=False)
            logger.info(f"✅ Complete data saved to {filename}")
        except Exception as e:
            logger.error(f"Error saving to JSON: {e}")
    
    def save_to_csv(self, filename="sih_problems_complete.csv"):
        """Save scraped data to CSV file"""
        try:
            if not self.problems:
                logger.warning("No data to save")
                return
            
            # Flatten the data for CSV
            flattened_data = []
            for problem in self.problems:
                row = {
                    'S.No': problem.get('sno'),
                    'Organization': problem.get('organization'),
                    'Title': problem.get('title'),
                    'Category': problem.get('category'),
                    'PS Number': problem.get('psNumber'),
                    'Submitted Ideas': problem.get('submittedIdeas'),
                    'Theme': problem.get('theme'),
                }
                
                # Add detailed data if available
                detailed = problem.get('detailed_data', {})
                row.update({
                    'Problem Statement ID': detailed.get('problemStatementId', ''),
                    'Detailed Description': detailed.get('description', ''),
                    'Department': detailed.get('department', ''),
                    'YouTube Link': json.dumps(detailed.get('youtubeLink', '')),
                    'Dataset Link': json.dumps(detailed.get('datasetLink', '')),
                    'Contact Info': json.dumps(detailed.get('contactInfo', ''))
                })
                
                flattened_data.append(row)
            
            df = pd.DataFrame(flattened_data)
            df.to_csv(filename, index=False, encoding='utf-8')
            logger.info(f"✅ Complete data saved to {filename}")
            
        except Exception as e:
            logger.error(f"Error saving to CSV: {e}")
    
    def print_summary(self):
        """Print comprehensive summary of scraped data"""
        if not self.problems:
            logger.info("No problems scraped")
            return
        
        total = len(self.problems)
        detailed_count = sum(1 for p in self.problems if p.get('detailed_data'))
        
        categories = {}
        themes = {}
        organizations = {}
        
        for problem in self.problems:
            cat = problem.get('category', 'Unknown')
            if cat:
                categories[cat] = categories.get(cat, 0) + 1
            
            theme = problem.get('theme', 'Unknown')
            if theme:
                themes[theme] = themes.get(theme, 0) + 1
            
            org = problem.get('organization', 'Unknown')
            if org:
                organizations[org] = organizations.get(org, 0) + 1
        
        print("\n" + "="*70)
        print(f"🎯 SIH 2025 COMPLETE SCRAPING SUMMARY")
        print("="*70)
        print(f"✅ Total Problems Scraped: {total}")
        print(f"📊 Problems with Detailed Data: {detailed_count} ({detailed_count/total*100:.1f}%)")
        
        if categories:
            print(f"\n📋 Categories:")
            for cat, count in sorted(categories.items(), key=lambda x: x[1], reverse=True):
                print(f"   • {cat}: {count}")
        
        if themes:
            print(f"\n🎨 Top Themes:")
            for theme, count in sorted(themes.items(), key=lambda x: x[1], reverse=True)[:8]:
                print(f"   • {theme}: {count}")
        
        if organizations:
            print(f"\n🏢 Top Organizations:")
            for org, count in sorted(organizations.items(), key=lambda x: x[1], reverse=True)[:8]:
                print(f"   • {org}: {count}")
        
        total_ideas = sum(p.get('submittedIdeas', 0) for p in self.problems)
        print(f"\n💡 Total Ideas Submitted: {total_ideas}")
        print("="*70)


def main():
    """Main function to run the complete scraper"""
    print("🚀 Starting Complete SIH 2025 Problem Statement Scraper...")
    print("📋 This version extracts both table data AND detailed modal information")
    
    # Initialize scraper
    scraper = CompleteSIHScraper(headless=False, detailed_scraping=True)
    
    try:
        # Scrape all data
        problems = scraper.scrape_all_problems_complete()
        
        if problems:
            # Print summary
            scraper.print_summary()
            
            # Save data
            scraper.save_to_json("sih_2025_problems_complete.json")
            scraper.save_to_csv("sih_2025_problems_complete.csv")
            
            print(f"\n🎉 Successfully scraped {len(problems)} problem statements!")
            print("📁 Files saved:")
            print("   • sih_2025_problems_complete.json")
            print("   • sih_2025_problems_complete.csv")
            
            # Show sample with detailed data
            print("\n📝 Sample Problem with Detailed Data:")
            for problem in problems[:1]:
                if problem.get('detailed_data'):
                    print(f"   📋 {problem.get('psNumber')}: {problem.get('title')}")
                    detailed = problem.get('detailed_data')
                    if detailed.get('description'):
                        print(f"   📖 Description: {detailed.get('description')[:100]}...")
                    if detailed.get('department'):
                        print(f"   🏢 Department: {detailed.get('department')}")
                    break
                
        else:
            print("❌ No problems were scraped.")
            
    except Exception as e:
        logger.error(f"Scraping failed: {e}")
        print(f"❌ Scraping failed: {e}")


if __name__ == "__main__":
    main()