

# DICTATION-01 - ADMIN CREATE DICTATION
## BACKEND
- connect gemini API through variable in .env
- use default model `gemini-3.5-transcribe`
- use gemini API to create subtitle have time from cms 's mp3 file
- API for amin to create a dictation

### DATABASE
#### TABLE DATABASE
- name
- file(file_url)
- image(file_url)
- subtitle

## CMS project
### navigation
- dictation
### page create-dictation(`/dictation/new`)
- have file mp3 input
- have progress bar
- have create dictation button 
- show all centences after have been created ( if they are existed )

# DICTATION-02 - ADMIN VIEW DICTATION
## BACKEND
- API for admin to view a dictation

## CMS project
### page create-dictation(`/dictation`)
- dictation list
- item (name,play button icon)
- play button icon have circle progress and pause button icon when it play
- clickt item name to page edit

# DICTATION-03 - ADMIN EDIT DICTATION
## BACKEND
- API for admin to view a dictation

## CMS project
### page edit-dictation(`/dictation/:id`)
- form to edit dictation
- can not edit file
- list of subtitle sentences
- click sentences read sentences
- there's edit button icon, click to edit

# DICTATION-04 - ADMIN DELETE DICTATION
## BACKEND
- API for admin to delete a dictation
## CMS project
### page edit-dictation(`/dictation/:id`)
- have button delete dictation

# DICTATION-05 - ADMIN CREATE DICTATION FROM YOUTUBE
## BACKEND
- download video from cms 's youtube link
- use default model `gemini-3.5-transcribe`
- use gemini API to create subtitle have time from video downloaded
- API for amin to create a dictation 
## CMS project
### page edit-dictation(`/dictation/new`)
- have youtube link input

# DICTATION-05 - VIEW DICTATION
## BACKEND
- API to view dictation 
- API to view dictation detail 
## Home project
### pageđ(`/`)
- The page is full width and its content sits in the middle, both horizontally and vertically. There is no hero block and no empty-state text.
- Create area:
  - a YouTube link input with a round icon button (arrow) next to it, which creates a dictation from the link
  - a file input shown as an "Upload a file" control with an icon, next to a round icon button (arrow) that creates a dictation from the chosen file
  - the round buttons are hidden while disabled, and they show a pointer on hover
  - a progress bar while a file uploads
  - the create buttons do not save the dictation to the database; the result is not stored and is cleared on reload
- After a create, show only the name of the created dictation, as a button. Do not show its sentences inline.
- Click the name to open a black modal:
  - a big round play/pause button in the centre; a progress ring around it follows the current sentence
  - the sentence being played is written as a line under the button, and it is revealed as the user types it: each word typed must match the next word of the sentence (case and punctuation are ignored), and the full sentence shows once every word is typed
  - the caret is a blinking underline and the box focuses automatically when the modal opens and after a sentence is chosen
  - pressing Space after the last word of the sentence moves on to the next sentence and plays it
  - Shift+Space plays or pauses, like the round button
  - an icon button opens the list of all sentences; clicking it again closes the list
  - in the list, click a sentence to play it from its start; the list closes
  - Escape closes the list first, then the modal; the modal has an X in the top-right corner
  - the modal opens with the audio playing (autoplay)
- Saved dictations: a list of the names of the saved dictations, each linking to `/dictation/<slug>`. The area is shown only when at least one dictation is saved.
- Do not show a save action on the home page.
