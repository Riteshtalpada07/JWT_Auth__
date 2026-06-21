import app from './src/app.js';
import connectDB from './src/config/database.js';

app.listen(3000,()=>{
    console.log("Server is runnig on port 3000");
    
});

connectDB();