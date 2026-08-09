# ABC Insurance - Claim Processing UI

This is React application provides an interactive implementation for ABC Insurance's modernized claim adjudication platform.

## Getting Started

### Run Local Development Server
```bash
npm run dev
```

## Strategy and Trade Off
- component Boundary 
    - Modular component 
- state management 
    - Redux/Jotai should hold the data manipultaion for the user session , it will be cleraed once user submit the stat to server
- data fetching /caching - Use React Query to cache the data temporary at client side , server side caching could be done for simiar req 

- AUth and validation logic live at server
 
- technique for rendering 20K+ row - Paged at server for larger data set , and at client virtualization is applied to save rendering cost 
- pagination vs infinite scroll vs virtualizations
    - Server side pagination for a larger set should allow client to have some buffer , client should implement virtualization to save render cost


stereming /partial loading , web workers , chunked operation for 150MB to 1 GB file - file operation s are on demand should be chunked through sterms when sent 

- optimistic vs pessimistic updates - decissions are optimisticly updated 