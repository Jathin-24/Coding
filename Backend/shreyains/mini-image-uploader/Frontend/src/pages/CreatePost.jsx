// import React from 'react'
import axios from 'axios';
import { useNavigate } from 'react-router-dom'

const CreatePost = () => {


  const navigate = useNavigate()
  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);

    await axios.post('http://localhost:3000/create-post', formData)
      .then(() => {
        navigate('/feed');
      })
  }
  return (
    <section className='create-post-section'>
      <h1>Create Post</h1>

      <form onSubmit={handleSubmit}>
        <input type='file' name='image' required />
        <input type='text' name='caption' required placeholder='Enter a caption for your image' />
        <button type='submit'>Upload</button>
      </form>
    </section>
  )
}

export default CreatePost