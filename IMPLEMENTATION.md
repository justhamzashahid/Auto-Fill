# Implementation Notes

## My Approach

I started by analyzing the PTC job application form to understand what I was working with. The form has multiple steps and uses the Eightfold AI platform. My plan was to build a Chrome extension that could detect form fields, fill them with data from the test-data.json file, and navigate through the steps automatically.

The basic structure I went with was:
- manifest.json for the extension config
- popup.html and popup.js for the user interface
- content.js for all the autofill logic
- background.js as a service worker
- test-data.json to store all the form data

## Challenges I faced and how I Solved Them

### Problem 1: Custom Dropdowns

The biggest issue I ran into was that the form doesn't use standard HTML select elements. When I first tested the extension, all the text fields filled perfectly but every single dropdown failed. I inspected the page and found out they're using custom dropdowns with role="combobox" and the options are button elements with role="option".

The label structure was also confusing at first. The label's for attribute doesn't point directly to the input, it points to a container div, and the actual combobox input is nested inside that container. Had to adjust my code to:
1. Find the label by text content
2. Get its for attribute
3. Use getElementById to find the container
4. Search for the combobox input inside it
5. Click it to open the dropdown
6. Wait for options to render
7. Find and click the matching option

### Problem 2: Fields Getting Filled Multiple Times

After getting dropdowns to work, I noticed values would appear and then disappear. Turns out I was trying to fill the same fields multiple times with slightly different label searches. For example, searching for both "phone number" and "phone" would match the same field twice, and searching for "name" would match both first name and last name fields.

Fixed this by:
- Checking if a field already has a value before filling it again
- Removing duplicate search attempts
- Being more specific with label text searches

### Problem 3: Wrong Country Selection

The phone country code field kept selecting "UM (+1) United States Minor Outlying Islands" instead of "US (+1) United States of America". This happened because my search for "US (+1)" was matching the first option that contained those characters.

I solved it by implementing a priority matching system:
1. First try exact match
2. Then try startsWith match
3. Finally try contains match but exclude "Minor Outlying"

### Problem 4: Finding the Right Selectors

Spent a good amount of time in Chrome DevTools inspecting elements to figure out the right selectors. The form uses ARIA roles heavily, which is good for accessibility but meant I had to adjust from traditional form selectors. Used the Elements panel a lot to trace how labels connect to inputs and how the dropdown menus are structured.

## What Works

The extension successfully fills:
- All contact information fields (name, email, phone)
- Source dropdown (how did you hear about us)
- Full name field on disability form
- Disability status dropdown
- Relocation preference
- Address fields (street, city, postal code)
- Salary expectations
- Remote work preference
- Legal work authorization
- Sponsorship requirement

## Known Limitations

### File Uploads
The extension doesn't handle resume or cover letter file uploads. These would need additional code to programmatically trigger file input dialogs and select files, which is more complex and has security restrictions.

### Phone Country Code
The phone country code sometimes selects the wrong country (Minor Outlying Islands instead of United States). The matching logic works most of the time but could be more robust.

### Multi-Step Navigation
The next button clicking works but could be more reliable. Sometimes it doesn't detect the button on the first try. Adding more wait time or retry logic would help.

### Date Fields
Didn't implement date field filling. The test data has a lastUpdated field but there's no specific date field mapping in the current implementation.

### State Dropdown
State field detection might not work consistently. Depends on whether it's rendered as a text input or dropdown on different steps.

## Estimated Time

Total time spent: around 3-4 hours with the help of AI as well obviously. I use Claude, even this doc was restructured with Claude's help.

Most of the time went into understanding the custom form components and debugging the dropdown behavior. The HTML inspection and trial-and-error with different selectors took longer than expected.

