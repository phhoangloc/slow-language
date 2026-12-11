# BLOG-01 - ADMIN CREATE BLOG
## BACKEND
- API for admin create blog
### DATABASE
#### TABLE word
- name
- slug
- detail
- image(file_url)
- dictation_id(dictation.id)
- dictation_file(dictation.file)
- category
- keyword
- description
## CMS project
### Navigator
- have `blog`
### page `/blog/new`
- a form to create a new blog
- have rich text box to input detail
- have drop and click box to upload image file
- input dictation by select a dictation from API
- have input file to create a new dictation and return id
#### RICH TEXT BOK
- if drop a picture into rich text box, upload and embed it's link and show picture in cursor 
- h1
- h2 
- h3
- h4
- h5
- B
- I
- U
- URL(embed a link into the highlighted text)
- IMG(embed a image by input link into the cursor)

# BLOG-02 - ADMIN VIEW BLOG
## BACKEND
- API for admin view blog
## CMS project
### page `/blog/`
- have list of blog
- click item to page edit

# BLOG-03 - ADMIN Edit BLOG
## BACKEND
- API for admin edit blog
## CMS project
### page `/blog/:id`
- a form to create a new blog
- have rich text box to input detail
- have drop and click box to upload image file
- have input file to create a new dictation and return id
- input dictation by select a dictation from API
#### RICH TEXT BOK
- if drop a picture into rich text box, upload and embed it's link and show picture in cursor 
- h1
- h2 
- h3
- h4
- h5
- B
- I
- U
- URL(embed a link into the highlighted text)
- IMG(embed a image by input link into the cursor)

# BLOG-04 - ADMIN DELETE BLOG
## BACKEND
- API for admin delete blog
## CMS project
### page `/blog/:id`
- have delete button to delete blog 