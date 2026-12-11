

# FILE-01 - ADMIN CREATE FILE
## BACKEND
- API for admin create file
- save file in `/public/file`
### DATABASE
#### TABLE file
- name 
- detail

## CMS project
### Navigator
- have `file`
### page `/file/new`
- a form to upload a file
- have file preview if file is image else icon,
- have a drop button to drop or click to upload file

# FILE-02 - ADMIN VIEW FILE
## BACKEND
- API for admin view list of file

## CMS project
### Navigator
- have `file`
### page `/file/`
- a list of file 
- item (name,icon (if file) or image(if image file) )

# FILE-03 - ADMIN VIEW FILE DETAIL
## BACKEND
- API for admin view file detail

## CMS project
### Navigator
- have `file`
### page `/file/:id`
- input to edit name
- have file preview if file is image else icon,
- have a drop button to drop or click to upload another file
# FILE-04 - ADMIN DELETE FILE
## BACKEND
- API for admin delete file
## CMS project
### Navigator
- have `file`
### page `/file/:id`
- have button to delete file