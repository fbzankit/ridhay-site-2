import requests
import sys
import json
from datetime import datetime

class RidhayWebsiteAPITester:
    def __init__(self, base_url="https://joyful-journey.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_items = {
            'blogs': [],
            'affiliates': [],
            'contacts': []
        }

    def run_test(self, name, method, endpoint, expected_status, data=None, auth_required=False):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if auth_required and self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and 'id' in response_data:
                        print(f"   Response ID: {response_data['id']}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_admin_login(self):
        """Test admin login"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data={"username": "admin", "password": "password"}
        )
        if success and 'access_token' in response:
            self.token = response['access_token']
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_get_me(self):
        """Test get current user"""
        return self.run_test("Get Current User", "GET", "auth/me", 200, auth_required=True)

    def test_site_settings(self):
        """Test site settings endpoints"""
        print("\n📋 Testing Site Settings...")
        
        # Get site settings
        success, settings = self.run_test("Get Site Settings", "GET", "site-settings", 200)
        if not success:
            return False
            
        # Update site settings
        update_data = {
            "hero_headline": "Updated Test Headline",
            "about_bio": "Updated test bio for Ridhay"
        }
        return self.run_test("Update Site Settings", "PUT", "site-settings", 200, 
                           data=update_data, auth_required=True)

    def test_social_links(self):
        """Test social links endpoints"""
        print("\n🔗 Testing Social Links...")
        
        # Get social links
        success, links = self.run_test("Get Social Links", "GET", "social-links", 200)
        
        # Create social link
        link_data = {
            "platform": "instagram",
            "url": "https://instagram.com/ridhaysukhija"
        }
        return self.run_test("Create Social Link", "POST", "social-links", 200, 
                           data=link_data, auth_required=True)

    def test_blogs_crud(self):
        """Test blog CRUD operations"""
        print("\n📝 Testing Blog Operations...")
        
        # Get blogs
        success, blogs = self.run_test("Get Blogs", "GET", "blogs", 200)
        if not success:
            return False
            
        # Create blog
        blog_data = {
            "title": "Test Blog Post",
            "content": "This is a test blog post content for Ridhay's website.",
            "excerpt": "Test excerpt for the blog post",
            "image_url": "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?w=400&h=300&fit=crop"
        }
        success, blog_response = self.run_test("Create Blog", "POST", "blogs", 200, 
                                             data=blog_data, auth_required=True)
        if not success:
            return False
            
        blog_id = blog_response.get('id')
        if blog_id:
            self.created_items['blogs'].append(blog_id)
            
            # Get specific blog
            success, _ = self.run_test(f"Get Blog {blog_id}", "GET", f"blogs/{blog_id}", 200)
            if not success:
                return False
                
            # Update blog
            update_data = {
                "title": "Updated Test Blog Post",
                "is_active": False
            }
            success, _ = self.run_test(f"Update Blog {blog_id}", "PUT", f"blogs/{blog_id}", 200, 
                                     data=update_data, auth_required=True)
            return success
        return False

    def test_affiliates_crud(self):
        """Test affiliate CRUD operations"""
        print("\n🤝 Testing Affiliate Operations...")
        
        # Get affiliates
        success, affiliates = self.run_test("Get Affiliates", "GET", "affiliates", 200)
        if not success:
            return False
            
        # Create affiliate
        affiliate_data = {
            "brand_name": "Test Brand",
            "description": "Test affiliate brand for Ridhay",
            "logo_url": "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=200&h=200&fit=crop",
            "affiliate_link": "https://example.com/affiliate-link"
        }
        success, affiliate_response = self.run_test("Create Affiliate", "POST", "affiliates", 200, 
                                                  data=affiliate_data, auth_required=True)
        if not success:
            return False
            
        affiliate_id = affiliate_response.get('id')
        if affiliate_id:
            self.created_items['affiliates'].append(affiliate_id)
            
            # Track affiliate click
            success, _ = self.run_test(f"Track Affiliate Click {affiliate_id}", "POST", 
                                     f"affiliates/{affiliate_id}/click", 200)
            if not success:
                return False
                
            # Update affiliate
            update_data = {
                "brand_name": "Updated Test Brand",
                "description": "Updated description"
            }
            success, _ = self.run_test(f"Update Affiliate {affiliate_id}", "PUT", 
                                     f"affiliates/{affiliate_id}", 200, 
                                     data=update_data, auth_required=True)
            return success
        return False

    def test_contacts_crud(self):
        """Test contact operations"""
        print("\n📧 Testing Contact Operations...")
        
        # Create contact (public endpoint)
        contact_data = {
            "name": "Test User",
            "email": "test@example.com",
            "message": "This is a test contact message for Ridhay's website."
        }
        success, contact_response = self.run_test("Create Contact", "POST", "contacts", 200, 
                                                data=contact_data)
        if not success:
            return False
            
        contact_id = contact_response.get('id')
        if contact_id:
            self.created_items['contacts'].append(contact_id)
            
            # Get contacts (admin only)
            success, _ = self.run_test("Get Contacts", "GET", "contacts", 200, auth_required=True)
            if not success:
                return False
                
            # Mark contact as read
            success, _ = self.run_test(f"Mark Contact Read {contact_id}", "PUT", 
                                     f"contacts/{contact_id}/read", 200, auth_required=True)
            return success
        return False

    def test_dashboard_analytics(self):
        """Test dashboard analytics"""
        return self.run_test("Dashboard Analytics", "GET", "analytics/dashboard", 200, auth_required=True)

    def test_advertisements(self):
        """Test advertisements endpoint"""
        return self.run_test("Get Advertisements", "GET", "advertisements", 200)

    def cleanup_created_items(self):
        """Clean up created test items"""
        print("\n🧹 Cleaning up created test items...")
        
        # Delete created blogs
        for blog_id in self.created_items['blogs']:
            self.run_test(f"Delete Blog {blog_id}", "DELETE", f"blogs/{blog_id}", 200, auth_required=True)
            
        # Delete created affiliates
        for affiliate_id in self.created_items['affiliates']:
            self.run_test(f"Delete Affiliate {affiliate_id}", "DELETE", f"affiliates/{affiliate_id}", 200, auth_required=True)

def main():
    print("🚀 Starting Ridhay Sukhija Website API Tests")
    print("=" * 60)
    
    tester = RidhayWebsiteAPITester()
    
    # Test sequence
    tests = [
        ("Root Endpoint", tester.test_root_endpoint),
        ("Admin Login", tester.test_admin_login),
        ("Get Current User", tester.test_get_me),
        ("Site Settings", tester.test_site_settings),
        ("Social Links", tester.test_social_links),
        ("Blog CRUD", tester.test_blogs_crud),
        ("Affiliate CRUD", tester.test_affiliates_crud),
        ("Contact CRUD", tester.test_contacts_crud),
        ("Dashboard Analytics", tester.test_dashboard_analytics),
        ("Advertisements", tester.test_advertisements),
    ]
    
    failed_tests = []
    
    for test_name, test_func in tests:
        try:
            if not test_func():
                failed_tests.append(test_name)
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {str(e)}")
            failed_tests.append(test_name)
    
    # Cleanup
    tester.cleanup_created_items()
    
    # Print results
    print("\n" + "=" * 60)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 60)
    print(f"Total tests run: {tester.tests_run}")
    print(f"Tests passed: {tester.tests_passed}")
    print(f"Tests failed: {tester.tests_run - tester.tests_passed}")
    print(f"Success rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if failed_tests:
        print(f"\n❌ Failed test categories: {', '.join(failed_tests)}")
        return 1
    else:
        print("\n✅ All test categories passed!")
        return 0

if __name__ == "__main__":
    sys.exit(main())