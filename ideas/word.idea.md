

# WORD-01 - ADMIN CREATE WORD
## BACKEND
- API for admin create word
### DATABASE
#### TABLE word
- word 
- mean
- example
- level (A1.A2,B1,B2,C1,C2)
- type (n,v,adv,adj)
- topic

## CMS project
### Navigator
- have `word`
### page `/words/new`
- a form to create a new word

# WORD-02 - ADMIN VIEW WORD
## BACKEND
- API for admin view word

## CMS project
### page `/words/`
- have list of word
- click to item of list to page `/words/:id/edit`

# WORD-03 - ADMIN EDIT WORD
## BACKEND
- API for admin edit word

## CMS project
### page `/words/:id/edit`
- a form to edit word

# WORD-04 - ADMIN DELETE WORD
## BACKEND
- API for admin delete word

## CMS project
### page `/words/:id/edit`
- a button to delete word

# WORD-04 - ADMIN UPLOAD AUDIO
### DATABASE
#### TABLE word
- sound (file_link)
- example_sound(file_link)
## CMS project
### page `/words/new`
- a file upload button to upload audio file
### page `/words/:id`
- a file upload button to upload audio file
