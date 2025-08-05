import { Router } from 'express';
import { signUp, signIn, getUserImage, getUsers, getFriends, getUser } from '../Controllers/UserController';
import { saveUser } from '../Middlewares/userAuth';

const router = Router();

router.post('/', (req, res) => {
    res.send(req.body);
})

router.post('/signup', saveUser, signUp);

router.post('/signin', signIn);

router.get('/getUserImage', getUserImage)

router.get('/getUser/:username', getUser)

router.get('/getUsers', getUsers)

router.get('/getFriends', getFriends)


export default router;
