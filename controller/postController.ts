import * as db from "../fake-db";

// Make calls to your db from this file!
async function getPosts(n = 5, sub = undefined) {
  return db.getPosts(n, sub).map(post=> db.decoratePost(post));
}

async function createPost(
  title: string,
  link: string,
  creator: number,
  description: string,
  subgroup: string
) {
  return db.addPost(title, link, creator, description, subgroup);
}

async function getPost(id:number){
  return db.getPost(id);
}

async function createComment( 
  postId: number,
  creator: number,
  description: string){
    return db.addComment(postId,creator,description)
  }

  async function editPost(postId:number, changes:{title:string, link:string, description:string}){

    return db.editPost(postId,changes)

  }
  async function deletePost(postId: number){
    return db.deletePost(postId)
  }

export { getPosts, createPost,getPost,createComment,editPost,deletePost };
