import { useState, useEffect } from "react";
import axios from "axios";

const Feed = () => {
  const [posts, setPosts] = useState([]);

  useEffect(() => {

    axios.get("http://localhost:3000/posts")
        .then((res) => {
          setPosts(res.data.posts);
          console.log(res);
        });
  }, []);

  return (
    <section className="feed-section">
      {
        posts.length === 0 ? (
          <p>No posts to display</p>
        ) : (
          posts.map((post) => (
            <div key={post._id} className="post">
              <img src={post.image} alt={post.caption} />
              <h3>{post.caption}</h3>
            </div>
          ))
        )
      }
    </section>
  );
};

export default Feed;
