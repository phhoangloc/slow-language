# USER-01 - USER REGISTRATION
## BACKEND
- API for user registration
- API for user active in email
- have send mail to confirm active
- email and password is saved in variable in .env
- if user's account is not active, cannot log in

### DATABASE
#### TABLE user
- username (equal or more than 6 character, unique)
- email (valid, unique)
- password (hash by bscrypt)
- active(boolean, default false)
- is_banned(boolean,default false)

## HOME Project
### header
- login (when is not logged in)
### page sign-up(`/signup`)
- have username,password,email input to register
- after register, send mail to confirm email and active account

# USER-02 - USER LOGIN
## BACKEND
- API for user login
- create API for admin to login
- use JWT to create access_token and refresh_token
- token save in cookie

## HOME Project
### page login(`/login`)
- have email and password input to login
- have "login by google" button
- in situation, login by google account but account has not register, create a user with a random password, send email to active account


# USER-03 - AMIN VIEW ALL USER
## BACKEND
- API for admin view all user

## CMS Project
### Navigation
- user
### page home(`/user`)
- have `new user` button
- have list of user
- click to item to edit

# USER-04 - ADMIN CREATE USER
## BACKEND
- API for admin create user

## CMS Project
### page home(`/user/new`)
- to create a new user

# USER-05 - ADMIN EDIT USER
## BACKEND
- API for admin edit user

### page home(`/user/:id/edit`)
- to edit a user

# USER-06 - AMIN BAN USER
## BACKEND
- API for admin ban user

## CMS Project
### page home(`/user/:id/edit`)
- have button to ban a user

## REQUIREMENT
- if user is banned, user cannot login

# USER-07 - USER EDIT MYSELF
## BACKEND
- API for user edit mysefl

## HOME Project
### header
- profile (icon) (when logged in)
- log out (icon) (when logged in)
### page home(`/profile`)
- to view myself
- have edit button to edit myself
### page home(`/profile/edit`)
- have a form to edit myself
- not use current password
- have new password input to change password
- send confirm code to current email save myself 's infor 