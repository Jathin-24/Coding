from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
import time


chrome_options = Options()
chrome_options.add_argument(r"user-data-dir=C:\Users\user\AppData\Local\Google\Chrome\User Data")
chrome_options.add_argument(r"profile-directory=Default")  # or Default

service = Service("C:\\Users\\user\\Downloads\\chromedriver-win64\\chromedriver-win64\\chromedriver.exe")


driver = webdriver.Chrome(service = service, options=chrome_options)

# driver.get("https://leetcode.com/accounts/login/")
driver.get("https://www.google.com")

time.sleep(6)

driver.quit()