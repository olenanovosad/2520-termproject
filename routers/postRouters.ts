// @ts-nocheck
import express from "express";
import * as database from "../controller/postController";
const router = express.Router();
import { ensureAuthenticated } from "../middleware/checkAuth";

router.get("/", async (req, res) => {
  const posts = await database.getPosts(20);
  const user = await req.user;
  res.render("posts", { posts, user });
});

router.get("/create", ensureAuthenticated, (req, res) => {
  res.render("createPosts");
});

router.post("/create", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
  const { title, link, description, subgroup } = req.body;
  
  // Validate form data
  if (!title?.trim() || !subgroup?.trim() ||
      (!link?.trim() && !description?.trim())) {
    return res.status(400).send("Please provide all required information.");
  }
  
  const creator = req.user.id;

  const post = await database.createPost(
    title,
    link,
    creator,
    description,
    subgroup
  );

  res.redirect(`/posts/show/${post.id}`);


});

router.get("/show/:postid", async (req, res) => {
  // ⭐ TODO
  const postId = Number(req.params.postid);
  const post = await database.getPost(postId);
  const user = req.user;

  res.render("individualPost", { post, user });

  res.render("individualPost");
});

router.get("/edit/:postid", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
  const postId = Number(req.params.postid);
  const post = await database.getPost(postId)

  if (req.user.id!==post.creator.id){
    return res.status(403).send("You cannot edit this post")
  }

  res.render("editPost",{post});


});

router.post("/edit/:postid", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
  const postId = Number(req.params.postid);
  const post = await database.getPost(postId);
  const user = req.user;

  if (user.id !== post.creator.id){
    return res.status(403).send("You can not edit this post")
  }
  const {title,link,description,subgroup} = req.body;

  if (!title?.trim() || !subgroup?.trim() ||
      (!link?.trim() && !description?.trim())) {
    return res.status(400).send("Please provide all required information.");
  }
  await database.editPost(postId,{title,link,description,subgroup})

  res.redirect(`/posts/show/${postId}`)

});

router.get("/deleteconfirm/:postid", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
  const postId = Number(req.params.postid);
  const post = await database.getPost(postId);
  const user = req.user;

  if (user.id !== post.creator.id){
    return res.status(403).send("You can not delete this post")
  }
  res.render("deleteConfirm",{post})
});

router.post("/delete/:postid", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
  const postId = Number(req.params.postid)
  const post = await database.getPost(postId)
  const user = req.user
  const decision = req.body.decision;

  if (user.id !== post.creator.id){
    return res.status(403).send("You can not delete this post")
  }

  if (decision === "cancel"){
    return res.redirect(`/posts/show/${postId}`)
  }
  if (decision=== "delete"){
    const subgroup = post.subgroup
    await database.deletePost(postId)
    return res.redirect(`/subs/show/${encodeURIComponent(subgroup)}`)
  }
  return res.status(400).send("Invalid deletion decision")
 



});

router.post(
  "/comment-create/:postid",
  ensureAuthenticated,
  async (req, res) => {
    // ⭐ TODO
    const postId = Number(req.params.postid);
    const creator = req.user?.id;
    const description = req.body.description
       
    if (!description?.trim()) {
      return res.status(400).send("Comment cannot be empty.");
    }

    await database.createComment(postId,creator,description);

    res.redirect(`/posts/show/${postId}`);


  }
);

router.post(
  "/vote/:postid",
  ensureAuthenticated,
  async(req,res) =>{
    const postId = Number(req.params.postid)
    const userId = req.user.id 
    const rawValue = req.body.setvoteto;
    const allowedValue = ["1","+1","-1","0"]

    if (!allowedValue.includes(rawValue)){
      return res.status(400).send("Invalid voting Value")
    }
    const value = Number(rawValue);

    await database.setVote(userId,postId,value)

    res.redirect(`/posts/show/${postId}`)


  }
)

export default router;
